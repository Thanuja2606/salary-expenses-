// ============================================
// models/Expense.js - Expense Schema
// ============================================
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['Food', 'Rent', 'Travel', 'Entertainment', 'Healthcare', 'Shopping', 'Others'],
      message: 'Invalid category'
    }
  },
  description: {
    type: String,
    trim: true,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
  // Tag for 50-30-20 rule: 'need', 'want', 'saving'
  type: {
    type: String,
    enum: ['need', 'want', 'saving'],
    default: 'want'
  }
}, {
  timestamps: true
});

// Index for fast queries by user and date
expenseSchema.index({ user: 1, date: -1 });
expenseSchema.index({ user: 1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
