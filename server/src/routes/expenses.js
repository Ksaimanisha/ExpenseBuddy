const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');
const Budget = require('../models/Budget');
const Alert = require('../models/Alert');
const { sendMLFeedback } = require('../utils/mlClient');

// Helper: check and create budget alerts
async function checkBudgetAlerts(userId, category, date) {
    const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const budget = await Budget.findOne({ user_id: userId, category, month });

    if (!budget) return;

    // Recalculate used amount
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59);

    const result = await Expense.aggregate([
        {
            $match: {
                user_id: userId,
                category,
                date: { $gte: startOfMonth, $lte: endOfMonth },
            },
        },
        { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const usedAmount = result.length > 0 ? result[0].total : 0;
    budget.used_amount = usedAmount;

    const usagePercent = (usedAmount / budget.monthly_limit) * 100;

    if (usagePercent >= 100 && !budget.alert_100_sent) {
        budget.alert_100_sent = true;
        await Alert.create({
            user_id: userId,
            type: 'BUDGET_EXCEEDED',
            category,
            message: `Budget exceeded for ${category}! You've spent ₹${usedAmount} of ₹${budget.monthly_limit}`,
        });
    } else if (usagePercent >= 80 && !budget.alert_80_sent) {
        budget.alert_80_sent = true;
        await Alert.create({
            user_id: userId,
            type: 'BUDGET_WARNING',
            category,
            message: `80% budget used for ${category}. Spent ₹${usedAmount} of ₹${budget.monthly_limit}`,
        });
    }

    await budget.save();
}

// Create expense
router.post('/', auth, async (req, res) => {
    try {
        const { amount, category, merchant, payment_mode, date, notes, source, receipt_id, ml_confidence } = req.body;

        if (!amount || amount <= 0) {
            return res.status(400).json({ error: 'Amount must be greater than 0' });
        }
        if (!category) {
            return res.status(400).json({ error: 'Category is required' });
        }

        const expenseDate = new Date(date || Date.now());
        if (expenseDate > new Date()) {
            return res.status(400).json({ error: 'Date cannot be in the future' });
        }

        const mongoose = require('mongoose');
        const isValidReceiptId = receipt_id && mongoose.Types.ObjectId.isValid(receipt_id);

        const expense = new Expense({
            user_id: req.userId,
            amount,
            category,
            merchant: merchant || '',
            payment_mode: payment_mode || 'Cash',
            date: expenseDate,
            notes: notes || '',
            source: source || 'manual',
            receipt_id: isValidReceiptId ? receipt_id : null,
            ml_confidence: ml_confidence || null,
        });

        await expense.save();

        // Check budget alerts
        await checkBudgetAlerts(req.userId, category, expenseDate);

        // Send feedback to ML service (fire and forget)
        if (merchant) {
            sendMLFeedback(merchant, notes || '', category, amount);
        }

        res.status(201).json(expense);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all expenses (with optional filters)
router.get('/', auth, async (req, res) => {
    try {
        const { startDate, endDate, category, page = 1, limit = 50 } = req.query;
        const filter = { user_id: req.userId };

        if (startDate || endDate) {
            filter.date = {};
            if (startDate) filter.date.$gte = new Date(startDate);
            if (endDate) filter.date.$lte = new Date(endDate);
        }
        if (category) filter.category = category;

        const expenses = await Expense.find(filter)
            .sort({ date: -1 })
            .skip((page - 1) * limit)
            .limit(parseInt(limit));

        const total = await Expense.countDocuments(filter);

        res.json({ expenses, total, page: parseInt(page), pages: Math.ceil(total / limit) });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get single expense
router.get('/:id', auth, async (req, res) => {
    try {
        const expense = await Expense.findOne({ _id: req.params.id, user_id: req.userId });
        if (!expense) return res.status(404).json({ error: 'Expense not found' });
        res.json(expense);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update expense
router.put('/:id', auth, async (req, res) => {
    try {
        const expense = await Expense.findOneAndUpdate(
            { _id: req.params.id, user_id: req.userId },
            req.body,
            { new: true, runValidators: true }
        );
        if (!expense) return res.status(404).json({ error: 'Expense not found' });

        // Re-check budget alerts
        await checkBudgetAlerts(req.userId, expense.category, expense.date);

        // Send feedback to ML service (fire and forget)
        if (expense.merchant) {
            sendMLFeedback(expense.merchant, expense.notes || '', expense.category, expense.amount);
        }

        res.json(expense);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete expense
router.delete('/:id', auth, async (req, res) => {
    try {
        const expense = await Expense.findOneAndDelete({ _id: req.params.id, user_id: req.userId });
        if (!expense) return res.status(404).json({ error: 'Expense not found' });
        res.json({ message: 'Expense deleted', id: req.params.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
