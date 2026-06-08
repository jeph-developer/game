const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/promotion-vehicles - list all
router.get('/', requireAuth, async (req, res) => {
  try {
    const { promotionId } = req.query;
    let query = `SELECT pv.*, pr.Title AS PromotionTitle, v.Make, v.Model, v.Year
                 FROM Promotion_Vehicle pv
                 JOIN Promotion pr ON pv.PromotionID = pr.PromotionID
                 JOIN Vehicle v ON pv.VehicleID = v.VehicleID`;
    let params = [];
    if (promotionId) {
      query += ' WHERE pv.PromotionID = ?';
      params.push(promotionId);
    }
    query += ' ORDER BY pv.PromotionVehicleID DESC';
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/promotion-vehicles
router.post('/', requireAuth, async (req, res) => {
  try {
    const { promotionId, vehicleId } = req.body;
    if (!promotionId || !vehicleId) {
      return res.status(400).json({ error: 'PromotionID and VehicleID required' });
    }
    const [result] = await db.execute(
      'INSERT INTO Promotion_Vehicle (PromotionID, VehicleID) VALUES (?, ?)',
      [promotionId, vehicleId]
    );
    res.status(201).json({ message: 'Vehicle linked to promotion', id: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Vehicle already linked to this promotion' });
    }
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/promotion-vehicles/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const [result] = await db.execute('DELETE FROM Promotion_Vehicle WHERE PromotionVehicleID = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Link not found' });
    res.json({ message: 'Link removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
