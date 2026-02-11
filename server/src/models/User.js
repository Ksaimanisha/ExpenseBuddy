const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    firebase_uid: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String }, // Optional for now to support old users/firebase
    created_at: { type: Date, default: Date.now },
    preferences: {
        currency: { type: String, default: 'INR' },
        monthly_budget: { type: Number, default: 0 },
        default_categories: { type: [String], default: ['Food', 'Travel', 'Shopping', 'Entertainment', 'Bills'] },
    },
});

module.exports = mongoose.model('User', userSchema);
