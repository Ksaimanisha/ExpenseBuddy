const mongoose = require('mongoose');
require('dotenv').config({ path: './server/.env' });
const Category = require('./server/src/models/Category');

mongoose.connect(process.env.MONGO_URI).then(async () => {
    try {
        const cats = await Category.find({ $or: [{ is_system: true }, { user_id: { $ne: null } }] });
        console.log('CATEGORIES_START');
        console.log(JSON.stringify(cats.map(c => c.name), null, 2));
        console.log('CATEGORIES_END');
    } catch (err) {
        console.error(err);
    } finally {
        mongoose.connection.close();
    }
});
