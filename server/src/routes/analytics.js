const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Expense = require('../models/Expense');

// Summary: total spent, category breakdown (current month)
router.get('/summary', auth, async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

        // Aggregate with lookup to filter by category type
        const [spendingResult, incomeResult, categoryResult, recentExpenses] = await Promise.all([
            // Total Spending (Expense items only)
            Expense.aggregate([
                { $match: { user_id: req.userId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: 'name',
                        as: 'category_info'
                    }
                },
                { $match: { 'category_info.type': 'Expense' } }, // Only include Expense types
                { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
            ]),
            // Total Income (Income items only)
            Expense.aggregate([
                { $match: { user_id: req.userId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: 'name',
                        as: 'category_info'
                    }
                },
                { $match: { 'category_info.type': 'Income' } },
                { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
            ]),
            // Category Breakdown (Overall distribution)
            Expense.aggregate([
                { $match: { user_id: req.userId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
                { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
                { $sort: { total: -1 } },
            ]),
            Expense.find({ user_id: req.userId }).sort({ date: -1 }).limit(10),
        ]);

        res.json({
            totalSpent: spendingResult[0]?.total || 0,
            totalIncome: incomeResult[0]?.total || 0,
            totalCount: spendingResult[0]?.count || 0,
            categoryBreakdown: categoryResult.map((c) => ({
                category: c._id,
                total: c.total,
                count: c.count,
            })),
            recentExpenses,
            month: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Daily spending (for bar chart)
router.get('/daily', auth, async (req, res) => {
    try {
        const now = new Date();
        const days = parseInt(req.query.days) || 30;
        const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

        const daily = await Expense.aggregate([
            { $match: { user_id: req.userId, date: { $gte: startDate } } },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'category',
                    foreignField: 'name',
                    as: 'category_info'
                }
            },
            { $match: { 'category_info.type': 'Expense' } }, // Filter for expenses only
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
                    total: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        res.json(daily);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Monthly trends (for line graph)
router.get('/monthly', auth, async (req, res) => {
    try {
        const months = parseInt(req.query.months) || 6;
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);

        const monthly = await Expense.aggregate([
            { $match: { user_id: req.userId, date: { $gte: startDate } } },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'category',
                    foreignField: 'name',
                    as: 'category_info'
                }
            },
            { $match: { 'category_info.type': 'Expense' } }, // Filter for expenses only
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
                    total: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        res.json(monthly);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Insights: weekday vs weekend, comparison
router.get('/insights', auth, async (req, res) => {
    try {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

        const [thisMonth, lastMonth, weekdayWeekend, lateNight, recurring] = await Promise.all([
            Expense.aggregate([
                { $match: { user_id: req.userId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: 'name',
                        as: 'cat'
                    }
                },
                { $match: { 'cat.type': 'Expense' } },
                { $group: { _id: '$category', total: { $sum: '$amount' } } },
            ]),
            Expense.aggregate([
                { $match: { user_id: req.userId, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: 'name',
                        as: 'cat'
                    }
                },
                { $match: { 'cat.type': 'Expense' } },
                { $group: { _id: '$category', total: { $sum: '$amount' } } },
            ]),
            Expense.aggregate([
                { $match: { user_id: req.userId, date: { $gte: startOfMonth, $lte: endOfMonth } } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: 'name',
                        as: 'cat'
                    }
                },
                { $match: { 'cat.type': 'Expense' } },
                {
                    $group: {
                        _id: { $cond: [{ $in: [{ $dayOfWeek: '$date' }, [1, 7]] }, 'weekend', 'weekday'] },
                        total: { $sum: '$amount' },
                        count: { $sum: 1 },
                    },
                },
            ]),
            Expense.aggregate([
                {
                    $match: {
                        user_id: req.userId,
                        date: { $gte: startOfMonth, $lte: endOfMonth },
                        $expr: {
                            $or: [
                                { $gte: [{ $hour: '$date' }, 22] }, // 10 PM onwards
                                { $lte: [{ $hour: '$date' }, 5] },  // Before 5 AM
                            ],
                        },
                    },
                },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: 'name',
                        as: 'cat'
                    }
                },
                { $match: { 'cat.type': 'Expense' } },
                { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
            ]),
            Expense.aggregate([
                { $match: { user_id: req.userId, date: { $gte: startOfLastMonth } } }, // Last 60 days approx
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'category',
                        foreignField: 'name',
                        as: 'cat'
                    }
                },
                { $match: { 'cat.type': 'Expense' } },
                { $group: { _id: '$merchant', count: { $sum: 1 }, total: { $sum: '$amount' } } },
                { $match: { count: { $gt: 2 }, _id: { $ne: '' } } },
                { $sort: { count: -1 } },
                { $limit: 3 },
            ]),
        ]);

        const thisMonthTotal = thisMonth.reduce((sum, c) => sum + c.total, 0);
        const lastMonthTotal = lastMonth.reduce((sum, c) => sum + c.total, 0);

        const lastMonthMap = {};
        lastMonth.forEach((c) => (lastMonthMap[c._id] = c.total));

        const comparison = thisMonth.map((c) => ({
            category: c._id,
            thisMonth: c.total,
            lastMonth: lastMonthMap[c._id] || 0,
            change: lastMonthMap[c._id] ? Math.round(((c.total - lastMonthMap[c._id]) / lastMonthMap[c._id]) * 100) : 100,
        }));

        const weekdayData = weekdayWeekend.find((w) => w._id === 'weekday') || { total: 0, count: 0 };
        const weekendData = weekdayWeekend.find((w) => w._id === 'weekend') || { total: 0, count: 0 };

        res.json({
            thisMonthTotal,
            lastMonthTotal,
            monthlyChange: lastMonthTotal ? Math.round(((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100) : 0,
            comparison,
            weekday: { total: weekdayData.total, count: weekdayData.count },
            weekend: { total: weekendData.total, count: weekendData.count },
            lateNight: { total: lateNight[0]?.total || 0, count: lateNight[0]?.count || 0 },
            recurring: recurring.map((r) => ({ merchant: r._id, count: r.count, total: r.total })),
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
