const mongoose = require('mongoose');

const mentorSchema = new mongoose.Schema({
    teacher_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
    mentor_id: { type: String, required: true, unique: true },
    mentor_semesters: [{ type: Number }]
}, { timestamps: true });

module.exports = mongoose.model('Mentor', mentorSchema);
