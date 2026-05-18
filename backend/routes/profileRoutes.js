// ============================================
// routes/profileRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, changePassword } = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

// All routes protected
router.get('/', protect, getProfile);              // GET  /api/profile
router.put('/', protect, updateProfile);           // PUT  /api/profile
router.put('/password', protect, changePassword);  // PUT  /api/profile/password

module.exports = router;
