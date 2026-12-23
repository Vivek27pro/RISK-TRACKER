const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema({
    account_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    father_name: { type: String },
    mother_name: { type: String },
    contact: { type: String },
    address: { type: String },
    student_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' }
}, { timestamps: true });

module.exports = mongoose.model('Parent', parentSchema);
