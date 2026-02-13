const mongoose = require('mongoose');
require('dotenv').config();
const Category = require('./src/models/Category');

async function debug() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const cats = await Category.find({});
        console.log('---CATEGORIES_LIST_START---');
        console.log(cats.map(c => c.name).join(' | '));
        console.log('---CATEGORIES_LIST_END---');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

debug();
