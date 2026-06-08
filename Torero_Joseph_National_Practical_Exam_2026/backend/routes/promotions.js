const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/promotions - list all (with optional search)
router.get('/', requireAuth, async (req, res) => {
  try {
    const { search } = req.query;
    let query = `SELECT p.*, u.FullName AS CreatedBy
                 FROM Promotion p
                 JOIN Users u ON p.UserID = u.UserID`;
    let params = [];
    if (search) {
      query += ' WHERE p.Title LIKE ? OR p.Description LIKE ?';
      const p = `%${search}%`;
      params = [p, p];
    }
    query += ' ORDER BY p.CreatedAt DESC';
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/promotions/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT p.*, u.FullName AS CreatedBy
       FROM Promotion p
       JOIN Users u ON p.UserID = u.UserID
       WHERE p.PromotionID = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Promotion not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/promotions
router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, description, discountPercent, startDate, endDate, status } = req.body;
    if (!title || !discountPercent || !startDate || !endDate) {
      return res.status(400).json({ error: 'Title, DiscountPercent, StartDate, EndDate required' });
    }
    const [result] = await db.execute(
      'INSERT INTO Promotion (UserID, Title, Description, DiscountPercent, StartDate, EndDate, Status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.session.userId, title, description || null, discountPercent, startDate, endDate, status || 'active']
    );
    res.status(201).json({ message: 'Promotion created', promotionId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/promotions/:id
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { title, description, discountPercent, startDate, endDate, status } = req.body;
    const [result] = await db.execute(
      'UPDATE Promotion SET Title=?, Description=?, DiscountPercent=?, StartDate=?, EndDate=?, Status=? WHERE PromotionID=?',
      [title, description, discountPercent, startDate, endDate, status, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Promotion not found' });
    res.json({ message: 'Promotion updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/promotions/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const [result] = await db.execute('DELETE FROM Promotion WHERE PromotionID = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Promotion not found' });
    res.json({ message: 'Promotion deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
