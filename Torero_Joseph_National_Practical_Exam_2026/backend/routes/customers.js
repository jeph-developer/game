const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/customers - list all (with optional search)
router.get('/', requireAuth, async (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM Customer';
    let params = [];
    if (search) {
      query += ' WHERE FirstName LIKE ? OR LastName LIKE ? OR Email LIKE ? OR Phone LIKE ?';
      const p = `%${search}%`;
      params = [p, p, p, p];
    }
    query += ' ORDER BY CreatedAt DESC';
    const [rows] = await db.execute(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/customers/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM Customer WHERE CustomerID = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Customer not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/customers
router.post('/', requireAuth, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, address, interestedVehicleType } = req.body;
    if (!firstName || !lastName || !email) {
      return res.status(400).json({ error: 'FirstName, LastName, Email required' });
    }
    const [result] = await db.execute(
      'INSERT INTO Customer (UserID, FirstName, LastName, Email, Phone, Address, InterestedVehicleType) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.session.userId, firstName, lastName, email, phone || null, address || null, interestedVehicleType || null]
    );
    res.status(201).json({ message: 'Customer created', customerId: result.insertId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/customers/:id
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, address, interestedVehicleType } = req.body;
    const [result] = await db.execute(
      'UPDATE Customer SET FirstName=?, LastName=?, Email=?, Phone=?, Address=?, InterestedVehicleType=? WHERE CustomerID=?',
      [firstName, lastName, email, phone, address, interestedVehicleType, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Customer not found' });
    res.json({ message: 'Customer updated' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/customers/:id
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const [result] = await db.execute('DELETE FROM Customer WHERE CustomerID = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Customer not found' });
    res.json({ message: 'Customer deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
