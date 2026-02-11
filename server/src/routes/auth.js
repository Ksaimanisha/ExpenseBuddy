const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Category = require('../models/Category');

const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_secret_for_demo';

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

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }

        let user = await User.findOne({ email });
        if (user) {
            // Check if this is a legacy account without a password
            if (!user.password) {
                // Allow "upgrading" legacy account with a password
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(password, salt);

                user.password = hashedPassword;
                if (name) user.name = name; // Update name if provided
                await user.save();

                const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
                return res.status(200).json({ user, token, message: 'Legacy account upgraded successfully' });
            }
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({ name, email, password: hashedPassword });
        await user.save();

        // Create system categories for new user
        const categories = SYSTEM_CATEGORIES.map((cat) => ({
            ...cat,
            user_id: user._id,
            is_system: true,
        }));
        await Category.insertMany(categories);

        // Generate JWT
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });

        res.status(201).json({ user, token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!password) {
            return res.status(400).json({ error: 'Password is required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Handle legacy users who don't have a password set
        if (!user.password) {
            return res.status(400).json({
                error: 'This account was created without a password. Please sign up again or contact support.',
                isLegacy: true
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Generate JWT
        const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });

        res.json({ user, token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get current user (protected route example)
router.get('/me', async (req, res) => {
    try {
        // We will move this to middleware soon, but for now we extract from token if present or header manually
        let token = req.headers['authorization'];
        if (token && token.startsWith('Bearer ')) {
            token = token.slice(7);
            const decoded = jwt.verify(token, JWT_SECRET);
            const user = await User.findById(decoded.userId);
            if (!user) return res.status(404).json({ error: 'User not found' });
            return res.json(user);
        }

        // Fallback for old manual ID header for now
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
