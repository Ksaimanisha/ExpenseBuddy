const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    image_url: { type: String, default: '' },
    raw_text: { type: String, default: '' },
    extracted_data: {
        amount: { type: Number, default: null },
        merchant: { type: String, default: '' },
        date: { type: Date, default: null },
    },
    status: { type: String, enum: ['pending', 'processed', 'failed'], default: 'pending' },
    created_at: { type: Date, default: Date.now },
});

receiptSchema.index({ user_id: 1 });

module.exports = mongoose.model('Receipt', receiptSchema);
