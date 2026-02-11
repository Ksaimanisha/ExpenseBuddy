const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Alert = require('../models/Alert');

// Get alerts
router.get('/', auth, async (req, res) => {
    try {
        const { unreadOnly } = req.query;
        const filter = { user_id: req.userId };
        if (unreadOnly === 'true') filter.is_read = false;

        const alerts = await Alert.find(filter).sort({ created_at: -1 }).limit(50);
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mark alert as read
router.put('/:id/read', auth, async (req, res) => {
    try {
        const alert = await Alert.findOneAndUpdate(
            { _id: req.params.id, user_id: req.userId },
            { is_read: true },
            { new: true }
        );
        if (!alert) return res.status(404).json({ error: 'Alert not found' });
        res.json(alert);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mark all as read
router.put('/read-all', auth, async (req, res) => {
    try {
        await Alert.updateMany({ user_id: req.userId, is_read: false }, { is_read: true });
        res.json({ message: 'All alerts marked as read' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
