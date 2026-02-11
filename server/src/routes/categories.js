const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Category = require('../models/Category');

// Get all categories for user (system + custom)
router.get('/', auth, async (req, res) => {
    try {
        const categories = await Category.find({
            $or: [{ user_id: req.userId }, { user_id: null, is_system: true }],
        }).sort({ is_system: -1, name: 1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create custom category
router.post('/', auth, async (req, res) => {
    try {
        const { name, type, color, icon } = req.body;
        if (!name) return res.status(400).json({ error: 'Category name is required' });

        const existing = await Category.findOne({ user_id: req.userId, name });
        if (existing) return res.status(400).json({ error: 'Category already exists' });

        const category = new Category({
            user_id: req.userId,
            name,
            type: type || 'Expense',
            color: color || '#6366f1',
            icon: icon || '📦',
            is_system: false,
        });
        await category.save();
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update category
router.put('/:id', auth, async (req, res) => {
    try {
        const category = await Category.findOne({ _id: req.params.id, user_id: req.userId });
        if (!category) return res.status(404).json({ error: 'Category not found' });
        if (category.is_system) return res.status(400).json({ error: 'Cannot edit system categories' });

        Object.assign(category, req.body);
        await category.save();
        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete category
router.delete('/:id', auth, async (req, res) => {
    try {
        const category = await Category.findOne({ _id: req.params.id, user_id: req.userId });
        if (!category) return res.status(404).json({ error: 'Category not found' });
        if (category.is_system) return res.status(400).json({ error: 'Cannot delete system categories' });

        await category.deleteOne();
        res.json({ message: 'Category deleted', id: req.params.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
