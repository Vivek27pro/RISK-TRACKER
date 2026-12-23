const mongoose = require('mongoose');

const priorityTaskSchema = new mongoose.Schema({
    account_id: { type: String, required: true, index: true }, // student account ID
    title: { type: String, required: true },
    description: { type: String, default: '' },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    deadline: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'done', 'overdue'], default: 'pending' },
    created_by: { type: String },
    created_by_name: { type: String, default: 'Mentor' },
    _seeded: { type: Boolean, default: false, index: true }
}, { timestamps: true });

module.exports = mongoose.model('PriorityTask', priorityTaskSchema);
