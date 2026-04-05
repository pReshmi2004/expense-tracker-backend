const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Expense  = require('../models/Expense');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect); // all expense routes require auth

// ── GET /api/expenses ──────────────────────────────────────────────────────
// Query params: category, type, startDate, endDate, search, page, limit, sort
router.get('/', async (req, res, next) => {
  try {
    const {
      category, type, startDate, endDate, search,
      page = 1, limit = 50, sort = '-date',
    } = req.query;

    const filter = { user: req.user._id };

    if (category) filter.category = category;
    if (type)     filter.type     = type;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }
    if (search) {
      filter.description = { $regex: search, $options: 'i' };
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Expense.countDocuments(filter);

    const expenses = await Expense.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      count: expenses.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      data: expenses,
    });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/expenses ─────────────────────────────────────────────────────
router.post(
  '/',
  [
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('amount').isFloat({ gt: 0 }).withMessage('Amount must be a positive number'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, errors: errors.array() });

    try {
      const expense = await Expense.create({ ...req.body, user: req.user._id });
      res.status(201).json({ success: true, data: expense });
    } catch (err) {
      next(err);
    }
  }
);

// ── GET /api/expenses/:id ──────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, user: req.user._id });
    if (!expense)
      return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, data: expense });
  } catch (err) {
    next(err);
  }
});

// ── PUT /api/expenses/:id ──────────────────────────────────────────────────
router.put(
  '/:id',
  [
    body('description').optional().trim().notEmpty(),
    body('amount').optional().isFloat({ gt: 0 }),
    body('date').optional().isISO8601(),
    body('category').optional().notEmpty(),
    body('type').optional().isIn(['income', 'expense']),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ success: false, errors: errors.array() });

    try {
      const expense = await Expense.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        req.body,
        { new: true, runValidators: true }
      );
      if (!expense)
        return res.status(404).json({ success: false, message: 'Expense not found' });
      res.json({ success: true, data: expense });
    } catch (err) {
      next(err);
    }
  }
);

// ── DELETE /api/expenses/:id ───────────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!expense)
      return res.status(404).json({ success: false, message: 'Expense not found' });
    res.json({ success: true, message: 'Expense deleted' });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/expenses (bulk delete) ────────────────────────────────────
router.delete('/', async (req, res, next) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || !ids.length)
      return res.status(400).json({ success: false, message: 'Provide an array of ids' });
    const result = await Expense.deleteMany({ _id: { $in: ids }, user: req.user._id });
    res.json({ success: true, deleted: result.deletedCount });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
