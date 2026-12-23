const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
    subject_name: { type: String, required: true },
    semester: { type: Number, required: true }
}, { _id: false });

const teacherSchema = new mongoose.Schema({
    account_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    teacher_id: { type: String, required: true },
    department: { type: String },
    subjects: [subjectSchema],
    contact: { type: String },
    address: { type: String }
}, { timestamps: true });

// Ensure each account has only one teacher profile
teacherSchema.index({ account_id: 1 }, { unique: true });
// Ensure teacher_id is globally unique
teacherSchema.index({ teacher_id: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Teacher', teacherSchema);
