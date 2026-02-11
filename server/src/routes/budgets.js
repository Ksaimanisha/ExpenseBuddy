const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Budget = require('../models/Budget');
const Expense = require('../models/Expense');

// Get budgets for current month
router.get('/', auth, async (req, res) => {
    try {
        const now = new Date();
        const month = req.query.month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        const budgets = await Budget.find({ user_id: req.userId, month });

        // Calculate used amounts
        const [year, mon] = month.split('-').map(Number);
        const startOfMonth = new Date(year, mon - 1, 1);
        const endOfMonth = new Date(year, mon, 0, 23, 59, 59);

        const spending = await Expense.aggregate([
            { $match: { user_id: req.userId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
            { $group: { _id: '$category', total: { $sum: '$amount' } } },
        ]);

        const spendingMap = {};
        spending.forEach((s) => (spendingMap[s._id] = s.total));

        const enriched = budgets.map((b) => ({
            ...b.toObject(),
            used_amount: spendingMap[b.category] || 0,
            percent: b.monthly_limit > 0 ? Math.round(((spendingMap[b.category] || 0) / b.monthly_limit) * 100) : 0,
        }));

        res.json(enriched);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Set/Update budget
router.post('/', auth, async (req, res) => {
    try {
        const { category, monthly_limit, month } = req.body;
        if (!category || !monthly_limit) {
            return res.status(400).json({ error: 'Category and monthly limit required' });
        }

        const now = new Date();
        const budgetMonth = month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

        let budget = await Budget.findOne({ user_id: req.userId, category, month: budgetMonth });

        if (budget) {
            budget.monthly_limit = monthly_limit;
            await budget.save();
        } else {
            budget = new Budget({
                user_id: req.userId,
                category,
                monthly_limit,
                month: budgetMonth,
            });
            await budget.save();
        }

        res.json(budget);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update budget
router.put('/:id', auth, async (req, res) => {
    try {
        const budget = await Budget.findOneAndUpdate(
            { _id: req.params.id, user_id: req.userId },
            { monthly_limit: req.body.monthly_limit },
            { new: true }
        );
        if (!budget) return res.status(404).json({ error: 'Budget not found' });
        res.json(budget);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete budget
router.delete('/:id', auth, async (req, res) => {
    try {
        const budget = await Budget.findOneAndDelete({ _id: req.params.id, user_id: req.userId });
        if (!budget) return res.status(404).json({ error: 'Budget not found' });
        res.json({ message: 'Budget deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get dynamic budget suggestion
router.get('/suggest', auth, async (req, res) => {
    try {
        const now = new Date();
        const months = [];
        for (let i = 1; i <= 3; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push({ start: d, end: new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59) });
        }

        const spending = await Expense.aggregate([
            { $match: { user_id: req.userId, date: { $gte: months[2].start, $lte: months[0].end } } },
            { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        ]);

        const suggestions = spending.map((s) => ({
            category: s._id,
            avg_monthly: Math.round(s.total / 3),
            suggested_budget: Math.round((s.total / 3) * 1.1), // 10% buffer
        }));

        res.json(suggestions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
