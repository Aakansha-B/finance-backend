const express = require('express');
const router = express.Router();
const {
  getAllRecords,
  getRecord,
  createRecord,
  updateRecord,
  deleteRecord,
  getStats
} = require('../controllers/record.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(protect);

// Statistics route (before :id route to avoid conflict)
router.get('/stats', getStats);

// Get all records - all roles can view
router.get('/', getAllRecords);

// Get single record - all roles can view
router.get('/:id', getRecord);

// Create record - analyst and admin only
router.post('/', restrictTo('analyst', 'admin'), createRecord);

// Update record - analyst (own) and admin (any)
router.patch('/:id', restrictTo('analyst', 'admin'), updateRecord);

// Delete record - admin only
router.delete('/:id', restrictTo('admin'), deleteRecord);

module.exports = router;