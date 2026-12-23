const Notification = require('../models/Notification');
const User = require('../models/User');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const AcademicRecord = require('../models/AcademicRecord');
const { catchAsync, AppError } = require('../utils/errorHandler');

exports.getNotifications = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id || req.user.id;
    const query = req.query.sent === 'true'
        ? { sender: req.user._id }
        : { account_id: accountId };
    const notifications = await Notification.find(query).sort({ createdAt: -1 }).limit(100);
    res.status(200).json({ success: true, notifications });
});

exports.markAsRead = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id || req.user.id;
    await Notification.updateMany(
        { account_id: accountId, isRead: false },
        { $set: { isRead: true, read_at: new Date() } }
    );
    res.status(200).json({ success: true, message: 'Notifications marked as read' });
});

exports.markOneAsRead = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id || req.user.id;
    const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, account_id: accountId },
        { $set: { isRead: true, read_at: new Date() } }
    );
    if (!notification) {
        return next(new AppError('Notification not found or access denied', 404));
    }
    res.status(200).json({ success: true });
});

// Allows mentor/teacher to send a notification to a student
exports.createNotification = catchAsync(async (req, res, next) => {
    // Role check: Only mentors and teachers can issue notifications
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors and teachers can send notifications', 403));
    }

    const { account_id, recipientId, studentId, recipientType, targetAudience, title, message, type, priority } = req.body;
    const audience = targetAudience || recipientType;
    const specificRecipientId = account_id || recipientId || studentId;
    const specificAudience = audience === 'Specific Student' || audience === 'Specific Parent';
    if (!message?.trim() || !audience) {
        return next(new AppError('message and targetAudience are required', 400));
    }
    if (specificAudience && !specificRecipientId) {
        return next(new AppError('account_id is required for a specific recipient', 400));
    }

    let recipients = [];
    if (specificAudience && audience === 'Specific Student') {
        const student = await Student.findOne({ $or: [{ _id: specificRecipientId }, { enrollment_no: specificRecipientId }] }).populate('account_id');
        if (student?.account_id) recipients = [student.account_id];
    } else if (specificAudience && audience === 'Specific Parent') {
        const student = await Student.findOne({ $or: [{ _id: specificRecipientId }, { enrollment_no: specificRecipientId }] }).populate({ path: 'parent_id', populate: { path: 'account_id' } });
        if (student?.parent_id?.account_id) recipients = [student.parent_id.account_id];
    } else if (account_id) {
        const recipient = await User.findOne({ account_id });
        if (recipient) recipients = [recipient];
    } else if (['All Students', 'High Risk Students', 'Medium Risk Students'].includes(audience)) {
        let studentQuery = {};
        if (audience !== 'All Students') {
            const allStudents = await Student.find().select('_id');
            const records = await AcademicRecord.find({ type: { $in: ['attendance', 'marks'] } });
            const byStudent = new Map();
            allStudents.forEach(student => byStudent.set(String(student._id), { attendance: [], marks: [] }));
            for (const r of records) {
                const id = String(r.studentId);
                const v = byStudent.get(id) || { attendance: [], marks: [] };
                if (r.type === 'attendance') v.attendance.push(r);
                else v.marks.push(r);
                byStudent.set(id, v);
            }
            const riskIds = [];
            byStudent.forEach((v, id) => {
                const attendance = v.attendance.length ? v.attendance.filter(r => r.status === 'present').length / v.attendance.length * 100 : 0;
                const latestMarks = new Map(v.marks.map(r => [`${r.subject}_${r.examType || 'General'}`, r]));
                const marks = [...latestMarks.values()];
                const average = marks.length ? marks.reduce((sum, r) => sum + (Number(r.marksObtained || 0) / Number(r.totalMarks || 100)) * 100, 0) / marks.length : 0;
                const risk = attendance < 60 || average < 50 ? 'High Risk Students' : attendance <= 75 ? 'Medium Risk Students' : 'Low Risk Students';
                if (risk === audience) riskIds.push(id);
            });
            studentQuery = { _id: { $in: riskIds } };
        }
        const students = await Student.find(studentQuery).populate('account_id');
        recipients = students.map(s => s.account_id).filter(Boolean);
    } else if (audience === 'All Parents' || audience === 'Parents of High Risk Students') {
        let parents = await Parent.find().populate('account_id');
        if (audience === 'Parents of High Risk Students') {
            const allStudents = await Student.find().select('_id');
            const records = await AcademicRecord.find({ type: { $in: ['attendance', 'marks'] } });
            const byStudent = new Map();
            allStudents.forEach(student => byStudent.set(String(student._id), { attendance: [], marks: [] }));
            records.forEach(r => { const id = String(r.studentId); const a = byStudent.get(id) || { attendance: [], marks: [] }; a[r.type].push(r); byStudent.set(id, a); });
            const highIds = new Set([...byStudent].filter(([, v]) => {
                const att = v.attendance.length ? v.attendance.filter(r => r.status === 'present').length / v.attendance.length * 100 : 0;
                const marks = v.marks;
                const avg = marks.length ? marks.reduce((s, r) => s + (Number(r.marksObtained || 0) / Number(r.totalMarks || 100)) * 100, 0) / marks.length : 0;
                return att < 60 || avg < 50;
            }).map(([id]) => id));
            parents = parents.filter(p => p.student_id && highIds.has(String(p.student_id)));
        }
        recipients = parents.map(p => p.account_id).filter(Boolean);
    } else {
        return next(new AppError('Unsupported or incomplete recipient audience', 400));
    }
    const uniqueRecipients = [...new Map(recipients.map(user => [String(user._id), user])).values()];
    if (!uniqueRecipients.length) return next(new AppError('No recipients found for this audience', 404));

    const allowedTypes = ['system', 'mentor', 'teacher', 'fee', 'academic', 'task', 'risk', 'event', 'general'];
    const chosenType = allowedTypes.includes(type) ? type : 'general';

    const allowedPriorities = ['low', 'medium', 'high', 'urgent'];
    const chosenPriority = allowedPriorities.includes(priority) ? priority : 'low';

    // Derive sender info strictly from server-authenticated user (never trust client)
    const notifications = await Notification.insertMany(uniqueRecipients.map(recipient => ({
        account_id: recipient.account_id, targetAudience: audience, sender: req.user._id,
        title: title ? title.trim() : 'Notification', message: message.trim(), type: chosenType,
        priority: chosenPriority, sender_name: req.user.name || 'Mentor', sender_role: req.user.role || 'mentor', isRead: false
    })));
    res.status(201).json({ success: true, notification: notifications[0], notifications, recipientCount: notifications.length });
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors and teachers can perform bulk notification uploads.', 403));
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
        return next(new AppError('No valid notification records provided.', 400));
    }

    const createdNotifications = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const targetIdentifier = row.account_id || row.enrollment_no || row.studentId || row['Student ID'] || row.email || row['Recipient Email'];
        const message = row.message || row['Message'] || row.text;
        const title = row.title || row['Title'] || 'Notification';
        const type = (row.type || row['Type'] || 'general').toLowerCase();
        const priority = (row.priority || row['Priority'] || 'low').toLowerCase();

        if (!targetIdentifier || !message) {
            errors.push({ row: rowNum, message: 'Missing required fields: Recipient (Student ID/Email) or Message.' });
            continue;
        }

        let recipient = await User.findOne({ account_id: String(targetIdentifier).trim() });
        if (!recipient) {
            recipient = await User.findOne({ email: String(targetIdentifier).trim().toLowerCase() });
        }
        if (!recipient) {
            const studentDoc = await Student.findOne({ enrollment_no: String(targetIdentifier).trim() }).populate('account_id');
            if (studentDoc && studentDoc.account_id) {
                recipient = studentDoc.account_id;
            }
        }

        if (!recipient || !recipient.account_id) {
            errors.push({ row: rowNum, message: `Recipient matching "${targetIdentifier}" was not found.` });
            continue;
        }

        const allowedTypes = ['system', 'mentor', 'teacher', 'fee', 'academic', 'task', 'risk', 'event', 'general'];
        const chosenType = allowedTypes.includes(type) ? type : 'general';

        const allowedPriorities = ['low', 'medium', 'high', 'urgent'];
        const chosenPriority = allowedPriorities.includes(priority) ? priority : 'low';

        try {
            const notification = await Notification.create({
                account_id: recipient.account_id,
                title: String(title).trim(),
                message: String(message).trim(),
                type: chosenType,
                priority: chosenPriority,
                sender_name: req.user.name || 'Mentor',
                sender_role: req.user.role || 'mentor',
                isRead: false
            });
            createdNotifications.push(notification);
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Notification creation failed for this row.' });
        }
    }

    res.status(200).json({
        success: true,
        message: `Bulk upload completed. Created ${createdNotifications.length} notification(s).`,
        inserted: createdNotifications.length,
        failed: errors.length,
        notifications: createdNotifications,
        errors
    });
});

