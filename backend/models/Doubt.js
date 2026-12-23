const mongoose = require('mongoose');

const doubtSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    teacherId: { type: String },
    teacherName: { type: String },
    subject: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    reply: { type: String },
    replyAt: { type: Date },
    status: { type: String, enum: ['pending', 'answered'], default: 'pending' }
}, { timestamps: true });

module.exports = mongoose.model('Doubt', doubtSchema);
