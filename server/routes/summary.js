const express = require('express');
const Expense  = require('../models/Expense');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// ── GET /api/summary/overview ──────────────────────────────────────────────
// Returns total income, total expense, balance, and count
router.get('/overview', async (req, res, next) => {
  try {
    const result = await Expense.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    const income  = result.find(r => r._id === 'income')  || { total: 0, count: 0 };
    const expense = result.find(r => r._id === 'expense') || { total: 0, count: 0 };

    res.json({
      success: true,
      data: {
        totalIncome:  income.total,
        totalExpense: expense.total,
        balance:      income.total - expense.total,
        totalCount:   income.count + expense.count,
      },
    });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/summary/monthly ───────────────────────────────────────────────
// Returns per-month income and expense totals for the last N months
router.get('/monthly', async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const since  = new Date();
    since.setMonth(since.getMonth() - months + 1);
    since.setDate(1);
    since.setHours(0, 0, 0, 0);

    const result = await Expense.aggregate([
      { $match: { user: req.user._id, date: { $gte: since } } },
      {
        $group: {
          _id: {
            year:  { $year:  '$date' },
            month: { $month: '$date' },
            type:  '$type',
          },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Reshape into { label, income, expense }[] for easy chart consumption
    const map = {};
    result.forEach(({ _id, total }) => {
      const key = `${_id.year}-${String(_id.month).padStart(2, '0')}`;
      if (!map[key]) map[key] = { label: key, income: 0, expense: 0 };
      map[key][_id.type] += total;
    });

    res.json({ success: true, data: Object.values(map) });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/summary/by-category ──────────────────────────────────────────
router.get('/by-category', async (req, res, next) => {
  try {
    const { type = 'expense', startDate, endDate } = req.query;
    const match = { user: req.user._id, type };
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate)   match.date.$lte = new Date(endDate);
    }

    const result = await Expense.aggregate([
      { $match: match },
      {
        $group: {
          _id:   '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const grandTotal = result.reduce((a, r) => a + r.total, 0);
    const data = result.map(r => ({
      category:   r._id,
      total:      r.total,
      count:      r.count,
      percentage: grandTotal ? +((r.total / grandTotal) * 100).toFixed(1) : 0,
    }));

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/summary/trend ────────────────────────────────────────────────
// Cumulative daily balance trend
router.get('/trend', async (req, res, next) => {
  try {
    const days  = parseInt(req.query.days) || 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const expenses = await Expense.find({
      user: req.user._id,
      date: { $gte: since },
    })
      .sort('date')
      .select('date amount type')
      .lean();

    let running = 0;
    const data  = expenses.map(e => {
      running += e.type === 'income' ? e.amount : -e.amount;
      return { date: e.date, balance: +running.toFixed(2) };
    });

    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
