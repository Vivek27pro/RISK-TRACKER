const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Mentor', required: true },
    title: { type: String, required: true },
    description: { type: String },
    date: { type: Date, required: true },
    endDate: { type: Date },
    targetAudience: { type: String, enum: ['All', 'Students Only', 'Teachers Only', 'High Risk Students', 'Students', 'Teachers'], default: 'All' },
    status: { type: String, enum: ['scheduled', 'completed', 'pending'], default: 'scheduled' }
});

module.exports = mongoose.model('Event', eventSchema);
