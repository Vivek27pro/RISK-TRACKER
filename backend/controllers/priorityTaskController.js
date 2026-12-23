const PriorityTask = require('../models/PriorityTask');
const User = require('../models/User');
const { catchAsync, AppError } = require('../utils/errorHandler');

// Student: get their priority tasks (scoped to authenticated user)
exports.getMyTasks = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id || req.user.id;
    const tasks = await PriorityTask.find({ account_id: accountId }).sort({ deadline: 1 });
    res.status(200).json({ success: true, tasks });
});

// Mentor/Teacher: create a priority task for a student
exports.createTask = catchAsync(async (req, res, next) => {
    // Role check: Only mentors and teachers can create tasks
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors and teachers can assign priority tasks', 403));
    }

    const { account_id, title, description, priority, deadline } = req.body;
    if (!account_id || !title || !deadline) {
        return next(new AppError('account_id, title, and deadline are required', 400));
    }

    // Verify that target student account exists
    const targetUser = await User.findOne({ account_id });
    if (!targetUser) {
        return next(new AppError('Target student account not found', 404));
    }

    const allowedPriorities = ['low', 'medium', 'high', 'urgent'];
    const chosenPriority = allowedPriorities.includes(priority) ? priority : 'medium';

    const creatorId = req.user.account_id || req.user.id;
    const task = await PriorityTask.create({
        account_id,
        title: title.trim(),
        description: description ? description.trim() : '',
        priority: chosenPriority,
        deadline: new Date(deadline),
        status: 'pending',
        created_by: creatorId,
        created_by_name: req.user.name || 'Mentor'
    });
    res.status(201).json({ success: true, task });
});

// Student: mark task as done (ownership verified via account_id)
exports.updateTaskStatus = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id || req.user.id;
    const { status } = req.body;

    if (!['pending', 'done', 'overdue'].includes(status)) {
        return next(new AppError('Invalid status value. Must be pending, done, or overdue', 400));
    }

    const task = await PriorityTask.findOneAndUpdate(
        { _id: req.params.id, account_id: accountId },
        { $set: { status } },
        { returnDocument: 'after' }
    );
    if (!task) return next(new AppError('Task not found or access denied', 404));
    res.status(200).json({ success: true, task });
});

// Auto-update overdue tasks
exports.updateOverdueTasks = catchAsync(async (req, res, next) => {
    await PriorityTask.updateMany(
        { deadline: { $lt: new Date() }, status: 'pending' },
        { $set: { status: 'overdue' } }
    );
    res.status(200).json({ success: true });
});

const Student = require('../models/Student');

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors and teachers can perform bulk task uploads.', 403));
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
        return next(new AppError('No valid task records provided.', 400));
    }

    const creatorId = req.user.account_id || req.user.id;
    const createdTasks = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const title = row.title || row['Task Title'] || row.task;
        const deadline = row.deadline || row['Deadline'] || row.dueDate;
        const targetIdentifier = row.account_id || row.enrollment_no || row.studentId || row['Student ID'] || row.email || row['Student Email'];
        const description = row.description || row['Description'] || '';
        const priority = (row.priority || row['Priority'] || 'medium').toLowerCase();

        if (!title || !deadline || !targetIdentifier) {
            errors.push({ row: rowNum, message: 'Missing required fields: Title, Deadline, or Student ID/Email.' });
            continue;
        }

        // Locate student account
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

        const allowedPriorities = ['low', 'medium', 'high', 'urgent'];
        const chosenPriority = allowedPriorities.includes(priority) ? priority : 'medium';

        try {
            const task = await PriorityTask.create({
                account_id: targetUser.account_id,
                title: String(title).trim(),
                description: String(description).trim(),
                priority: chosenPriority,
                deadline: new Date(deadline),
                status: 'pending',
                created_by: creatorId,
                created_by_name: req.user.name || 'Mentor'
            });
            createdTasks.push(task);
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Task creation failed for this row.' });
        }
    }

    res.status(200).json({
        success: true,
        message: `Bulk upload completed. Created ${createdTasks.length} task(s).`,
        inserted: createdTasks.length,
        failed: errors.length,
        tasks: createdTasks,
        errors
    });
});

