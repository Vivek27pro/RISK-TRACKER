const mongoose = require('mongoose');

const academicRecordSchema = new mongoose.Schema({
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    subject: {
        type: String,
        required: true,
        trim: true,
        lowercase: true
    },
    type: { type: String, enum: ['attendance', 'marks'], required: true },

    // For Attendance
    date: { type: String },
    lectureSlot: { type: String, default: 'Lecture 1', trim: true }, // Added lecture slot
    status: { type: String, enum: ['present', 'absent', 'late'] },
    remarks: { type: String },

    // For Marks
    examType: {
        type: String,
        trim: true,
        lowercase: true
    },
    marksObtained: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 100 },
}, { timestamps: true });

// Ensures unique attendance per student, subject, date, and lecture slot
academicRecordSchema.index(
    { studentId: 1, subject: 1, date: 1, lectureSlot: 1, type: 1 },
    { unique: true, partialFilterExpression: { type: 'attendance' } }
);

// Ensures only ONE marks record exists per student, subject, and exam type
academicRecordSchema.index(
    { studentId: 1, subject: 1, examType: 1, type: 1 },
    { unique: true, partialFilterExpression: { type: 'marks' } }
);

module.exports = mongoose.model('AcademicRecord', academicRecordSchema);