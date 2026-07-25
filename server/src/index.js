require('dotenv').config();
const dns = require('dns');
try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    dns.setDefaultResultOrder('ipv4first');
} catch (e) {
    console.log('DNS setup warning:', e.message);
}
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// 1. Initial Mongoose configuration
mongoose.set('bufferCommands', false);

// 2. Connect to MongoDB (with fallback to MongoMemoryServer if Atlas/remote fails)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smartexpense';

async function connectDB() {
    try {
        console.log('Connecting to MongoDB Atlas / Remote URI...');
        await mongoose.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 5000,
            socketTimeoutMS: 10000,
        });
        console.log('✅ Connected to MongoDB Successfully');
    } catch (err) {
        console.error('⚠️ Primary MongoDB connection failed:', err.message);
        console.log('🔄 Attempting fallback to in-memory MongoDB server...');
        try {
            const { MongoMemoryServer } = require('mongodb-memory-server');
            const mongod = await MongoMemoryServer.create({
                binary: { version: '4.4.29' }
            });
            const uri = mongod.getUri();
            await mongoose.connect(uri);
            console.log('✅ Connected to Fallback In-Memory MongoDB at', uri);
        } catch (fallbackErr) {
            console.error('❌ Fallback MongoDB connection failed:', fallbackErr.message);
        }
    }
}

connectDB();

// 3. Load routes and middleware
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

app.use(cors());
app.use(express.json({ limit: '10mb' }));
const path = require('path');
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Middleware to check DB connection for API requests
app.use((req, res, next) => {
    if (mongoose.connection.readyState !== 1 && !req.path.includes('/health')) {
        return res.status(503).json({
            error: 'Database connection is initializing... please wait a moment.',
            status: 'DB_DOWN'
        });
    }
    next();
});

app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/receipts', receiptRoutes);

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
        timestamp: new Date().toISOString()
    });
});

// Database Inspector API Endpoint
app.get('/api/db-view', async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({ error: 'Database not connected yet.' });
        }
        const db = mongoose.connection.db;
        const collections = await db.listCollections().toArray();
        const dbData = {};

        for (const col of collections) {
            const name = col.name;
            const documents = await db.collection(name).find({}).toArray();
            // Sanitize sensitive fields if user model
            if (name === 'users') {
                documents.forEach(doc => { if (doc.password) doc.password = '[PROTECTED_HASH]'; });
            }
            dbData[name] = {
                count: documents.length,
                documents: documents
            };
        }

        res.json({
            status: 'success',
            connection: {
                host: mongoose.connection.host,
                port: mongoose.connection.port,
                name: mongoose.connection.name,
                readyState: mongoose.connection.readyState
            },
            collectionsCount: collections.length,
            collections: dbData
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});

module.exports = app;
