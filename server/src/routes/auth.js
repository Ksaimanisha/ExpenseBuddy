const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Category = require('../models/Category');

// Default system categories
const SYSTEM_CATEGORIES = [
    { name: 'Food', color: '#ef4444', icon: '🍕', type: 'Expense' },
    { name: 'Travel', color: '#f59e0b', icon: '✈️', type: 'Expense' },
    { name: 'Shopping', color: '#8b5cf6', icon: '🛒', type: 'Expense' },
    { name: 'Entertainment', color: '#ec4899', icon: '🎬', type: 'Expense' },
    { name: 'Bills', color: '#6366f1', icon: '📄', type: 'Expense' },
    { name: 'Education', color: '#14b8a6', icon: '📚', type: 'Expense' },
    { name: 'Health', color: '#22c55e', icon: '💊', type: 'Expense' },
    { name: 'Groceries', color: '#84cc16', icon: '🥬', type: 'Expense' },
    { name: 'Transport', color: '#f97316', icon: '🚌', type: 'Expense' },
    { name: 'Other', color: '#64748b', icon: '📦', type: 'Expense' },
];

// Register / Login
router.post('/register', async (req, res) => {
    try {
        const { name, email, firebase_uid } = req.body;

        let user = await User.findOne({ email });
        if (user) {
            return res.json({ user, isNew: false });
        }

        user = new User({ name, email, firebase_uid });
        await user.save();

        // Create system categories for new user
        const categories = SYSTEM_CATEGORIES.map((cat) => ({
            ...cat,
            user_id: user._id,
            is_system: true,
        }));
        await Category.insertMany(categories);

        res.status(201).json({ user, isNew: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get current user
router.get('/me', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        if (!userId) return res.status(401).json({ error: 'Not authenticated' });

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update preferences
router.put('/preferences', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        const { currency, monthly_budget } = req.body;

        const user = await User.findByIdAndUpdate(
            userId,
            { $set: { 'preferences.currency': currency, 'preferences.monthly_budget': monthly_budget } },
            { new: true }
        );

        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
