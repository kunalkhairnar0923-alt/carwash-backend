const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const {
  getAllBookings,
  getAdminStats,
  getRevenueReport,
  getPopularityReport,
} = require('../dataStore');

router.get('/dashboard/stats', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    res.json(getAdminStats());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/bookings/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    res.json(getAllBookings());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/reports/revenue', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    res.json(getRevenueReport());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/reports/popularity', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    res.json(getPopularityReport());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
