const mongoose = require('mongoose');

const feeNotificationSchema = new mongoose.Schema({
    account_id: { type: String, required: true, index: true }, // student account ID
    semester: { type: Number, required: true },
    fee_amount: { type: Number, required: true },
    deadline: { type: Date, required: true },
    message: { type: String, default: 'Have you completed your semester fee payment?' },
    status: { type: String, enum: ['active', 'resolved'], default: 'active' },
    student_response: { type: String, enum: ['pending', 'yes', 'no'], default: 'pending' },
    responded_at: { type: Date },
    created_by: { type: String }, // mentor account_id
    created_by_name: { type: String, default: 'Mentor' },
    _seeded: { type: Boolean, default: false, index: true }
}, { timestamps: true });

module.exports = mongoose.model('FeeNotification', feeNotificationSchema);
