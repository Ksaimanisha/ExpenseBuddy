const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, required: true },
    monthly_limit: { type: Number, required: true, min: 1 },
    used_amount: { type: Number, default: 0 },
    month: { type: String, required: true }, // Format: YYYY-MM
    alert_80_sent: { type: Boolean, default: false },
    alert_100_sent: { type: Boolean, default: false },
});

budgetSchema.index({ user_id: 1, month: 1 });

module.exports = mongoose.model('Budget', budgetSchema);
