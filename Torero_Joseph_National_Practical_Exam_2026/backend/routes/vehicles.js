const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/vehicles - list all (with optional search)
router.get('/', requireAuth, async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM Vehicle';
    let params = [];
    if (search) {
      query += ' WHERE Make LIKE ? OR Model LIKE ? OR Type LIKE ?';
      const p = `%${search}%`;
      params = [p, p, p];
    }
    query += ' ORDER BY CreatedAt DESC';
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/vehicles/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM Vehicle WHERE VehicleID = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Vehicle not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/vehicles
router.post('/', requireAuth, async (req, res) => {
  try {
    const { make, model, year, price, type, status, imageURL } = req.body;
    if (!make || !model || !year || !price) {
      return res.status(400).json({ error: 'Make, Model, Year, Price required' });
    }
    const [result] = await db.execute(
      'INSERT INTO Vehicle (Make, Model, Year, Price, Type, Status, ImageURL) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [make, model, year, price, type || null, status || 'available', imageURL || null]
    );
    res.status(201).json({ message: 'Vehicle created', vehicleId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/vehicles/:id
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { make, model, year, price, type, status, imageURL } = req.body;
    const [result] = await db.execute(
      'UPDATE Vehicle SET Make=?, Model=?, Year=?, Price=?, Type=?, Status=?, ImageURL=? WHERE VehicleID=?',
      [make, model, year, price, type, status, imageURL, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ message: 'Vehicle updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/vehicles/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const [result] = await db.execute('DELETE FROM Vehicle WHERE VehicleID = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ message: 'Vehicle deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
