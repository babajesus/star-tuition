const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // STxxx format
    password: { type: String, required: true },
    name: { type: String, required: true },
    email: { type: String, default: '' }, // Added for real notifications
    class: { type: String, required: true },
    batch: { type: String, required: true },
    subjects: [{ type: String }],
    profilePicture: { type: String, default: '' },
    attendance: { type: Number, default: 0 },
    attendanceHistory: [{
        date: { type: String }, // YYYY-MM-DD
        status: { type: String, enum: ['Present', 'Absent', 'Late', 'Excused'], default: 'Present' }
    }],
    results: [{ type: Object }], // Simple array of objects for now to match current structure
    notes: [{ type: Object }],
    answerSheets: [{ type: Object }]
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
