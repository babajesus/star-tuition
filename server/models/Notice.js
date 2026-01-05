const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
    title: { type: String, required: true },
    type: { type: String, required: true }, // e.g., 'General', 'Exam', 'Holiday'
    content: { type: String, required: true },
    date: { type: String, required: true }  // e.g., '2025-01-01'
}, { timestamps: true });

module.exports = mongoose.model('Notice', noticeSchema);
