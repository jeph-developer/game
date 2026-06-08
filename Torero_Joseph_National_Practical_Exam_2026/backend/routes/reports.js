const express = require('express');
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// GET /api/reports/customer-promotions
// Report: all customers and promotions that apply to vehicles they might be interested in
router.get('/customer-promotions', requireAuth, async (req, res) => {
  try {
    const query = `
      SELECT
        c.CustomerID,
        c.FirstName,
        c.LastName,
        c.Email AS CustomerEmail,
        c.Phone,
        c.InterestedVehicleType,
        v.VehicleID,
        v.Make,
        v.Model,
        v.Year,
        v.Price,
        p.PromotionID,
        p.Title AS PromotionTitle,
        p.Description AS PromotionDescription,
        p.DiscountPercent,
        p.StartDate,
        p.EndDate,
        p.Status AS PromotionStatus
      FROM Customer c
      LEFT JOIN Vehicle v ON (c.InterestedVehicleType IS NULL OR c.InterestedVehicleType = '' OR v.Type = c.InterestedVehicleType)
      LEFT JOIN Promotion_Vehicle pv ON v.VehicleID = pv.VehicleID
      LEFT JOIN Promotion p ON pv.PromotionID = p.PromotionID AND p.Status = 'active'
      ORDER BY c.CustomerID, v.VehicleID, p.PromotionID
    `;
    const [rows] = await db.execute(query);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
