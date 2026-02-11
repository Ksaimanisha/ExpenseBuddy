const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    category: { type: String, required: true },
    merchant: { type: String, default: '' },
    payment_mode: { type: String, enum: ['UPI', 'Cash', 'Card', 'Other'], default: 'Cash' },
    date: { type: Date, required: true },
    notes: { type: String, default: '' },
    source: { type: String, enum: ['manual', 'ocr'], default: 'manual' },
    receipt_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Receipt', default: null },
    ml_confidence: { type: Number, default: null },
    created_at: { type: Date, default: Date.now },
});

expenseSchema.index({ user_id: 1, date: -1 });
expenseSchema.index({ user_id: 1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
