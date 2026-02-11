const mongoose = require('mongoose');

const chatSessionSchema = new mongoose.Schema({
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    intent: { type: String, default: '' },
    question: { type: String, required: true },
    response: { type: String, required: true },
    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('ChatSession', chatSessionSchema);
