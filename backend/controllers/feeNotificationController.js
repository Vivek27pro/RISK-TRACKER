const FeeNotification = require('../models/FeeNotification');
const User = require('../models/User');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const { catchAsync, AppError } = require('../utils/errorHandler');

// Get fee notifications (role-scoped)
exports.getStudentFeeNotifications = catchAsync(async (req, res, next) => {
    const userRole = req.user.role;
    let query = { status: 'active' };

    if (userRole === 'student') {
        const accountId = req.user.account_id || req.user.id;
        query.account_id = accountId;
    } else if (userRole === 'parent') {
        const parent = await Parent.findOne({ account_id: req.user._id });
        if (!parent || !parent.student_id) {
            return res.status(200).json({ success: true, feeNotifications: [] });
        }
        const student = await Student.findById(parent.student_id);
        if (!student) {
            return res.status(200).json({ success: true, feeNotifications: [] });
        }
        const studentUser = await User.findById(student.account_id);
        const studentAccountId = studentUser ? studentUser.account_id : student.enrollment_no;
        query.account_id = studentAccountId;
    } else {
        // Mentor / Teacher: optional student filter or all notifications
        if (req.query.student_account_id) {
            query.account_id = req.query.student_account_id;
        }
    }

    const feeNotifications = await FeeNotification.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, feeNotifications });
});

// Mentor/Teacher: create a fee confirmation request for a student
exports.createFeeNotification = catchAsync(async (req, res, next) => {
    // Role check: Only mentors and teachers can create fee notifications
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors and teachers can issue fee notifications', 403));
    }

    const { account_id, semester, fee_amount, deadline, message } = req.body;
    if (!account_id || !semester || !fee_amount || !deadline) {
        return next(new AppError('account_id, semester, fee_amount, and deadline are required', 400));
    }

    // Verify that target student account exists
    const targetUser = await User.findOne({ account_id });
    if (!targetUser) {
        return next(new AppError('Target student account not found', 404));
    }

    const creatorId = req.user.account_id || req.user.id;
    const feeNotification = await FeeNotification.create({
        account_id,
        semester: Number(semester),
        fee_amount: Number(fee_amount),
        deadline: new Date(deadline),
        message: message ? message.trim() : 'Have you completed your semester fee payment?',
        status: 'active',
        student_response: 'pending',
        created_by: creatorId,
        created_by_name: req.user.name || 'Mentor'
    });
    res.status(201).json({ success: true, feeNotification });
});

// Student: respond YES or NO to mentor's fee confirmation (ownership enforced)
exports.respondToFeeConfirmation = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id || req.user.id;
    const { response } = req.body; // 'yes' | 'no'

    if (!['yes', 'no'].includes(response)) {
        return next(new AppError("Response must be 'yes' or 'no'", 400));
    }

    const update = {
        student_response: response,
        responded_at: new Date()
    };
    // If YES, resolve the notification
    if (response === 'yes') {
        update.status = 'resolved';
    }

    const feeNotification = await FeeNotification.findOneAndUpdate(
        { _id: req.params.id, account_id: accountId },
        { $set: update },
        { returnDocument: 'after' }
    );
    if (!feeNotification) {
        return next(new AppError('Fee notification not found or access denied', 404));
    }
    sendResponse(res, 200, 'Fee notification response saved', { feeNotification });
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors and teachers can perform bulk fee notification uploads.', 403));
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
        return next(new AppError('No valid fee notification records provided.', 400));
    }

    const creatorId = req.user.account_id || req.user.id;
    const createdFeeNotifications = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const targetIdentifier = row.account_id || row.enrollment_no || row.studentId || row['Student ID'] || row.email || row['Student Email'];
        const semester = row.semester || row['Semester'] || 1;
        const fee_amount = row.fee_amount || row.amount || row['Fee Amount'] || row['Amount'];
        const deadline = row.deadline || row['Deadline'] || row.dueDate;
        const message = row.message || row['Message'] || 'Have you completed your semester fee payment?';

        if (!targetIdentifier || !fee_amount || !deadline) {
            errors.push({ row: rowNum, message: 'Missing required fields: Student ID/Email, Fee Amount, or Deadline.' });
            continue;
        }

        let targetUser = await User.findOne({ account_id: String(targetIdentifier).trim() });
        if (!targetUser) {
            targetUser = await User.findOne({ email: String(targetIdentifier).trim().toLowerCase() });
        }
        if (!targetUser) {
            const studentDoc = await Student.findOne({ enrollment_no: String(targetIdentifier).trim() }).populate('account_id');
            if (studentDoc && studentDoc.account_id) {
                targetUser = studentDoc.account_id;
            }
        }

        if (!targetUser || !targetUser.account_id) {
            errors.push({ row: rowNum, message: `Student matching "${targetIdentifier}" was not found.` });
            continue;
        }

        try {
            const feeNotification = await FeeNotification.create({
                account_id: targetUser.account_id,
                semester: Number(semester) || 1,
                fee_amount: Number(fee_amount),
                deadline: new Date(deadline),
                message: String(message).trim(),
                status: 'active',
                student_response: 'pending',
                created_by: creatorId,
                created_by_name: req.user.name || 'Mentor'
            });
            createdFeeNotifications.push(feeNotification);
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Creation failed for this row.' });
        }
    }

    res.status(200).json({
        success: true,
        message: `Bulk upload completed. Created ${createdFeeNotifications.length} fee notification(s).`,
        inserted: createdFeeNotifications.length,
        failed: errors.length,
        feeNotifications: createdFeeNotifications,
        errors
    });
});

