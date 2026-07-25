require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/smartexpense';

async function inspect() {
    console.log('🔍 Connecting to Database...');
    try {
        await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 3000 });
        console.log('✅ Connected to MongoDB Atlas/Remote DB successfully.');
    } catch (err) {
        console.log('⚠️ Could not connect to Atlas/Remote URI, attempting local fallback connection...');
        try {
            await mongoose.connect('mongodb://127.0.0.1:27017/smartexpense', { serverSelectionTimeoutMS: 3000 });
            console.log('✅ Connected to Local MongoDB server.');
        } catch (e) {
            console.error('❌ Could not connect to MongoDB:', e.message);
            process.exit(1);
        }
    }

    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('\n📊 DATABASE SUMMARY');
    console.log('==================');
    console.log(`Database Name: ${db.databaseName}`);
    console.log(`Total Collections: ${collections.length}\n`);

    for (const col of collections) {
        const count = await db.collection(col.name).countDocuments();
        console.log(`📂 Collection: [${col.name}] - ${count} document(s)`);
        if (count > 0) {
            const samples = await db.collection(col.name).find({}).limit(3).toArray();
            console.log('   Sample documents:', JSON.stringify(samples, null, 2));
        }
    }

    await mongoose.disconnect();
    process.exit(0);
}

inspect();
