// ============================================
// routes/expenseRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary
} = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected (require login)
router.get('/summary', protect, getExpenseSummary);  // GET  /api/expenses/summary
router.get('/', protect, getExpenses);               // GET  /api/expenses
router.post('/', protect, addExpense);               // POST /api/expenses
router.put('/:id', protect, updateExpense);          // PUT  /api/expenses/:id
router.delete('/:id', protect, deleteExpense);       // DELETE /api/expenses/:id

module.exports = router;
