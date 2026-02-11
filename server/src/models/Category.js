const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true },
    type: { type: String, enum: ['Expense', 'Income'], default: 'Expense' },
    color: { type: String, default: '#6366f1' },
    icon: { type: String, default: '💰' },
    created_at: { type: Date, default: Date.now },
    is_system: { type: Boolean, default: false },
});

categorySchema.index({ user_id: 1 });

module.exports = mongoose.model('Category', categorySchema);
