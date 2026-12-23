const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    account_id: { type: String, required: true, index: true },
    targetAudience: { type: String, default: 'Specific Student', index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    title: { type: String, default: 'Notification' },
    message: { type: String, required: true },
    sender_name: { type: String, default: 'System' },
    sender_role: { type: String, enum: ['system', 'mentor', 'teacher', 'admin'], default: 'system' },
    type: { type: String, enum: ['system', 'mentor', 'teacher', 'fee', 'academic', 'task', 'risk', 'event', 'general'], default: 'general' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'low' },
    isRead: { type: Boolean, default: false },
    read_at: { type: Date },
    _seeded: { type: Boolean, default: false, index: true }
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
