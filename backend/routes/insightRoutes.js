// ============================================
// routes/insightRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const { getInsights } = require('../controllers/insightController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getInsights);  // GET /api/insights

module.exports = router;
