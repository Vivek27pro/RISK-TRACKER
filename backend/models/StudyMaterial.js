const mongoose = require('mongoose');

const studyMaterialSchema = new mongoose.Schema({
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
    title: { type: String, required: true },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    videoLinks: [{ label: String, url: String }],
    fileUrl: { type: String },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Intermediate' },
    duration: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('StudyMaterial', studyMaterialSchema);
