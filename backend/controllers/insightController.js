// ============================================
// controllers/insightController.js
// Smart Insights & Recommendations Engine
// ============================================
const Expense = require('../models/Expense');
const User = require('../models/User');

// 50-30-20 Rule Categories
const NEEDS_CATEGORIES = ['Food', 'Rent', 'Healthcare'];
const WANTS_CATEGORIES = ['Travel', 'Entertainment', 'Shopping'];

// @route   GET /api/insights
// @desc    Get salary-based insights and alerts
// @access  Private
const getInsights = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month ? Number(month) - 1 : currentDate.getMonth();
    const targetYear = year ? Number(year) : currentDate.getFullYear();

    const startDate = new Date(targetYear, targetMonth, 1);
    const endDate = new Date(targetYear, targetMonth + 1, 0, 23, 59, 59);

    // Get all expenses for the month
    const expenses = await Expense.find({
      user: req.user.id,
      date: { $gte: startDate, $lte: endDate }
    });

    const salary = user.salary || 0;
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const savings = salary - totalExpenses;
    const savingsPercent = salary > 0 ? (savings / salary) * 100 : 0;
    const spendingPercent = salary > 0 ? (totalExpenses / salary) * 100 : 0;

    // --- Category breakdown ---
    const categoryTotals = {};
    expenses.forEach(exp => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    // --- 50-30-20 Analysis ---
    const needsTotal = expenses
      .filter(e => NEEDS_CATEGORIES.includes(e.category))
      .reduce((sum, e) => sum + e.amount, 0);
    const wantsTotal = expenses
      .filter(e => WANTS_CATEGORIES.includes(e.category))
      .reduce((sum, e) => sum + e.amount, 0);
    const othersTotal = expenses
      .filter(e => !NEEDS_CATEGORIES.includes(e.category) && !WANTS_CATEGORIES.includes(e.category))
      .reduce((sum, e) => sum + e.amount, 0);

    const idealNeeds = salary * 0.5;
    const idealWants = salary * 0.3;
    const idealSavings = salary * 0.2;

    // --- Build Alerts & Recommendations ---
    const alerts = [];
    const recommendations = [];

    if (salary === 0) {
      alerts.push({
        type: 'info',
        icon: '💡',
        message: 'Set your monthly salary in your profile to get personalized insights!'
      });
    } else {
      // Overspending alert
      if (spendingPercent > 100) {
        alerts.push({
          type: 'danger',
          icon: '🚨',
          message: `You've spent ${spendingPercent.toFixed(1)}% of your salary! You are ₹${Math.abs(savings).toLocaleString()} over budget this month.`
        });
      } else if (spendingPercent > 80) {
        alerts.push({
          type: 'warning',
          icon: '⚠️',
          message: `You've spent ${spendingPercent.toFixed(1)}% of your salary. Only ₹${savings.toLocaleString()} remaining this month.`
        });
      } else if (spendingPercent > 50) {
        alerts.push({
          type: 'caution',
          icon: '📊',
          message: `You've used ${spendingPercent.toFixed(1)}% of your salary. You're doing okay, but watch your spending.`
        });
      } else {
        alerts.push({
          type: 'success',
          icon: '✅',
          message: `Great job! You've only spent ${spendingPercent.toFixed(1)}% of your salary this month.`
        });
      }

      // Savings alert
      if (savingsPercent < 0) {
        recommendations.push({
          priority: 'high',
          icon: '💸',
          message: `You are overspending by ₹${Math.abs(savings).toLocaleString()}. Cut down on non-essential expenses immediately.`
        });
      } else if (savingsPercent < 20) {
        recommendations.push({
          priority: 'medium',
          icon: '🐷',
          message: `Your savings (${savingsPercent.toFixed(1)}%) are below the recommended 20%. Try to save at least ₹${(idealSavings - savings).toLocaleString()} more.`
        });
      } else {
        recommendations.push({
          priority: 'low',
          icon: '🎉',
          message: `Excellent! You're saving ${savingsPercent.toFixed(1)}% of your salary. Keep it up!`
        });
      }

      // Category-specific tips
      if (needsTotal > idealNeeds) {
        recommendations.push({
          priority: 'medium',
          icon: '🏠',
          message: `Your essential expenses (Food, Rent, Healthcare) are ₹${(needsTotal - idealNeeds).toLocaleString()} above the 50% guideline.`
        });
      }
      if (wantsTotal > idealWants) {
        recommendations.push({
          priority: 'medium',
          icon: '🎭',
          message: `You're overspending on wants (Entertainment, Travel) by ₹${(wantsTotal - idealWants).toLocaleString()}. Consider cutting back.`
        });
      }

      // Find highest spending category
      const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
      if (topCategory) {
        const topCategoryPercent = ((topCategory[1] / salary) * 100).toFixed(1);
        recommendations.push({
          priority: 'info',
          icon: '📌',
          message: `Your biggest expense this month is ${topCategory[0]} at ₹${topCategory[1].toLocaleString()} (${topCategoryPercent}% of salary).`
        });
      }
    }

    // --- Prediction: Next Month ---
    const last3MonthsData = await Expense.aggregate([
      {
        $match: {
          user: req.user._id,
          date: {
            $gte: new Date(new Date().setMonth(new Date().getMonth() - 3))
          }
        }
      },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' } },
          total: { $sum: '$amount' }
        }
      }
    ]);

    let predictedNextMonth = null;
    if (last3MonthsData.length >= 2) {
      const avg = last3MonthsData.reduce((s, d) => s + d.total, 0) / last3MonthsData.length;
      // Simple weighted average (recent months have more weight)
      predictedNextMonth = Math.round(avg * 1.02); // Small growth factor
    }

    res.json({
      success: true,
      insights: {
        salary,
        totalExpenses,
        savings,
        savingsPercent: savingsPercent.toFixed(1),
        spendingPercent: spendingPercent.toFixed(1),
        categoryTotals,
        rule503020: {
          needs: { actual: needsTotal, ideal: idealNeeds, percent: salary > 0 ? ((needsTotal / salary) * 100).toFixed(1) : 0 },
          wants: { actual: wantsTotal, ideal: idealWants, percent: salary > 0 ? ((wantsTotal / salary) * 100).toFixed(1) : 0 },
          savings: { actual: savings, ideal: idealSavings, percent: savingsPercent.toFixed(1) }
        },
        alerts,
        recommendations,
        predictedNextMonth,
        month: targetMonth + 1,
        year: targetYear
      }
    });
  } catch (err) {
    console.error('Insights error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getInsights };
