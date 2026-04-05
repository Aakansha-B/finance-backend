const express = require('express');
const router = express.Router();
const { 
  getAllUsers, 
  getUser, 
  updateUser, 
  deleteUser 
} = require('../controllers/user.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

// All user management routes require admin role
router.use(protect);  // All routes below are protected
router.use(restrictTo('admin'));  // All routes below require admin

router.get('/', getAllUsers);
router.get('/:id', getUser);
router.patch('/:id', updateUser);
router.delete('/:id', deleteUser);

module.exports = router;