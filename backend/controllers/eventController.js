const Event = require('../models/Event');
const Mentor = require('../models/Mentor');
const Teacher = require('../models/Teacher');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.getAllEvents = catchAsync(async (req, res, next) => {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const audienceByRole = {
        student: ['All', 'Students', 'Students Only'],
        teacher: ['All', 'Teachers Only'],
        mentor: ['All', 'Students', 'Students Only', 'Teachers', 'Teachers Only', 'High Risk Students'],
        parent: ['All', 'Students', 'Students Only']
    };
    const allowedAudiences = audienceByRole[req.user.role] || ['All'];
    const events = await Event.find({
        $and: [
            { targetAudience: { $in: allowedAudiences } },
            { $or: [
            { endDate: { $gte: today } },
            { endDate: { $exists: false }, date: { $gte: today } }
            ] }
        ]
    }).populate({
        path: 'mentorId',
        populate: { path: 'teacher_id', select: 'name' }
    }).sort({ date: 1 });
    sendResponse(res, 200, 'Events retrieved successfully', { events });
});

exports.createEvent = catchAsync(async (req, res, next) => {
    // Only mentors and teachers can create events
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors and teachers can schedule events', 403));
    }

    const { title, description, date, endDate, status, targetAudience } = req.body;
    if (!title || !date) {
        return next(new AppError('Title and date are required', 400));
    }

    // Derive mentorId from authenticated user
    const teacherProfile = await Teacher.findOne({ account_id: req.user._id });
    let mentorProfile = teacherProfile ? await Mentor.findOne({ teacher_id: teacherProfile._id }) : null;

    if (!mentorProfile && teacherProfile) {
        mentorProfile = await Mentor.create({
            teacher_id: teacherProfile._id,
            mentor_id: teacherProfile.teacher_id + '_mentor'
        });
    }

    const mentorId = mentorProfile ? mentorProfile._id : req.user._id;

    const event = await Event.create({
        mentorId,
        title: title.trim(),
        description: description ? description.trim() : '',
        date: new Date(date),
        endDate: endDate ? new Date(endDate) : new Date(date),
        targetAudience: targetAudience || 'All',
        status: status || 'scheduled'
    });

    sendResponse(res, 201, 'Event created successfully', { event });
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors and teachers can perform bulk event uploads.', 403));
    }

    let records = [];
    if (req.body && Array.isArray(req.body.records)) {
        records = req.body.records;
    } else if (req.body && Array.isArray(req.body)) {
        records = req.body;
    } else if (req.file) {
        const xlsx = require('xlsx');
        const fs = require('fs');
        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        records = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
        fs.unlink(req.file.path, () => {});
    }

    if (!records || records.length === 0) {
        return next(new AppError('No valid event records provided.', 400));
    }

    const teacherProfile = await Teacher.findOne({ account_id: req.user._id });
    let mentorProfile = teacherProfile ? await Mentor.findOne({ teacher_id: teacherProfile._id }) : null;
    if (!mentorProfile && teacherProfile) {
        mentorProfile = await Mentor.create({
            teacher_id: teacherProfile._id,
            mentor_id: teacherProfile.teacher_id + '_mentor'
        });
    }
    const mentorId = mentorProfile ? mentorProfile._id : req.user._id;

    const createdEvents = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;
        const title = row.title || row['Event Title'] || row.name;
        const date = row.date || row.startDate || row['Date'];
        const description = row.description || row['Description'] || '';
        const status = row.status || row['Status'] || 'scheduled';

        if (!title || !date) {
            errors.push({ row: rowNum, message: 'Missing required fields: Title or Date.' });
            continue;
        }

        try {
            const event = await Event.create({
                mentorId,
                title: String(title).trim(),
                description: String(description).trim(),
                date: new Date(date),
                status: String(status).trim()
            });
            createdEvents.push(event);
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Event creation failed for this row.' });
        }
    }

    sendResponse(res, 200, `Bulk upload completed. Created ${createdEvents.length} event(s).`, {
        inserted: createdEvents.length,
        failed: errors.length,
        events: createdEvents,
        errors
    });
});

