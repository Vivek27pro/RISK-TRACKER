const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    account_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    enrollment_no: { type: String, required: true },
    semester: { type: Number, required: true, default: 1 },
    year: { type: Number },
    department: { type: String },
    section: { type: String, trim: true, default: '' }, // Optional section/batch
    gender: { type: String },
    contact: { type: String },
    address: { type: String },
    photo: { type: String },
    parent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
    mentor_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' }
}, { timestamps: true });

studentSchema.index({ account_id: 1 }, { unique: true });
studentSchema.index({ enrollment_no: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Student', studentSchema);