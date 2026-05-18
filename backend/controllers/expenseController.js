// ============================================
// controllers/expenseController.js
// ============================================
const Expense = require('../models/Expense');

// @route   GET /api/expenses
// @desc    Get all expenses for logged-in user
// @access  Private
const getExpenses = async (req, res) => {
  try {
    const { month, year, category, page = 1, limit = 20 } = req.query;

    // Build filter object
    const filter = { user: req.user.id };

    // Filter by month/year if provided
    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      filter.date = { $gte: startDate, $lte: endDate };
    } else if (year) {
      filter.date = {
        $gte: new Date(year, 0, 1),
        $lte: new Date(year, 11, 31, 23, 59, 59)
      };
    }

    if (category) filter.category = category;

    // Paginate results
    const skip = (page - 1) * limit;
    const totalCount = await Expense.countDocuments(filter);
    const expenses = await Expense.find(filter)
      .sort({ date: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: expenses.length,
      total: totalCount,
      pages: Math.ceil(totalCount / limit),
      currentPage: Number(page),
      expenses
    });
  } catch (err) {
    console.error('Get expenses error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @route   POST /api/expenses
// @desc    Add new expense
// @access  Private
const addExpense = async (req, res) => {
  const { amount, category, description, date, type } = req.body;

  if (!amount || !category) {
    return res.status(400).json({ success: false, message: 'Amount and category are required' });
  }

  try {
    const expense = await Expense.create({
      user: req.user.id,
      amount,
      category,
      description,
      date: date || Date.now(),
      type: type || 'want'
    });

    res.status(201).json({
      success: true,
      message: 'Expense added successfully!',
      expense
    });
  } catch (err) {
    console.error('Add expense error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @route   PUT /api/expenses/:id
// @desc    Update an expense
// @access  Private
const updateExpense = async (req, res) => {
  try {
    let expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    // Ensure the expense belongs to the logged-in user
    if (expense.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this expense' });
    }

    expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Expense updated!', expense });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
// @access  Private
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found' });
    }

    if (expense.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this expense' });
    }

    await expense.deleteOne();
    res.json({ success: true, message: 'Expense deleted successfully!' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @route   GET /api/expenses/summary
// @desc    Get monthly summary (total, by category)
// @access  Private
const getExpenseSummary = async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? Number(month) - 1 : currentDate.getMonth();
    const targetYear = year ? Number(year) : currentDate.getFullYear();

    const startDate = new Date(targetYear, targetMonth, 1);
    const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    // Aggregate by category
    const categoryBreakdown = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { total: -1 } }
    ]);

    // Total for the month
    const totalResult = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const totalExpenses = totalResult.length > 0 ? totalResult[0].total : 0;

    // Monthly trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);

    const monthlyTrend = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' }
          },
          total: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    res.json({
      success: true,
      summary: {
        totalExpenses,
        categoryBreakdown,
        monthlyTrend,
        month: targetMonth + 1,
        year: targetYear
      }
    });
  } catch (err) {
    console.error('Summary error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getExpenses, addExpense, updateExpense, deleteExpense, getExpenseSummary };
