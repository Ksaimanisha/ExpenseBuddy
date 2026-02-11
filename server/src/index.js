require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/auth');
const expenseRoutes = require('./routes/expenses');
const categoryRoutes = require('./routes/categories');
const budgetRoutes = require('./routes/budgets');
const alertRoutes = require('./routes/alerts');
const analyticsRoutes = require('./routes/analytics');
const chatRoutes = require('./routes/chat');
const receiptRoutes = require('./routes/receipts');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/receipts', receiptRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Connect to MongoDB and start server
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smartexpense';

mongoose
    .connect(MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
    })
    .then(() => {
        console.log('✅ Connected to MongoDB');
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB connection error:', err.message);
        if (err.message.includes('SSL') || err.message.includes('tls')) {
            console.error('💡 TIP: This might be an IP whitelist issue in MongoDB Atlas or a local firewall blocking SSL.');
        }

        // Disable buffering so pending queries fail immediately instead of timing out
        mongoose.set('bufferCommands', false);

        // Start server anyway for demo mode
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT} (no DB - requests will fail)`);
        });
    });

module.exports = app;
