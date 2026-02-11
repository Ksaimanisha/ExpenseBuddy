const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['BUDGET_WARNING', 'BUDGET_EXCEEDED'], required: true },
    category: { type: String, default: '' },
    message: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
    is_read: { type: Boolean, default: false },
});

alertSchema.index({ user_id: 1, is_read: 1 });

module.exports = mongoose.model('Alert', alertSchema);
