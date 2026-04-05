const express = require('express');
const router = express.Router();
const {
  getOverview,
  getCategoryBreakdown,
  getMonthlyTrends,
  getRecentActivity,
  getDateRangeStats
} = require('../controllers/summary.controller');
const { protect } = require('../middleware/auth.middleware');

// All summary routes require authentication
// All roles (viewer, analyst, admin) can access summaries
router.use(protect);

router.get('/overview', getOverview);
router.get('/category', getCategoryBreakdown);
router.get('/monthly', getMonthlyTrends);
router.get('/recent', getRecentActivity);
router.get('/date-range', getDateRangeStats);

module.exports = router;