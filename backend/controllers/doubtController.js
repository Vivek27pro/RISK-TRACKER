const mongoose = require('mongoose');
const Doubt = require('../models/Doubt');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.getAllDoubts = catchAsync(async (req, res, next) => {
    const userRole = req.user.role;
    let query = {};

    // IDOR / BOLA Prevention: Scope query to authenticated user's access boundaries
    if (userRole === 'student') {
        const student = await Student.findOne({ account_id: req.user._id });
        if (!student) {
            return sendResponse(res, 200, 'Doubts retrieved successfully', { doubts: [] });
        }
        query = { studentId: student._id };
    } else if (userRole === 'parent') {
        const parent = await Parent.findOne({ account_id: req.user._id });
        if (!parent || !parent.student_id) {
            return sendResponse(res, 200, 'Doubts retrieved successfully', { doubts: [] });
        }
        query = { studentId: parent.student_id };
    }
    // Teachers and mentors can view doubts

    const doubts = await Doubt.find(query)
        .populate({
            path: 'studentId',
            populate: { path: 'account_id', select: 'name email' }
        })
        .sort({ createdAt: -1 });

    sendResponse(res, 200, 'Doubts retrieved successfully', { doubts });
});

exports.createDoubt = catchAsync(async (req, res, next) => {
    // Only students can create doubts
    if (req.user.role !== 'student') {
        return next(new AppError('Forbidden: Only students can submit doubts', 403));
    }

    const { subject, title, description, teacherId, teacherName } = req.body;
    if (!subject || !title || !description) {
        return next(new AppError('Subject, title, and description are required', 400));
    }

    // Derive studentId strictly from authenticated user's student profile
    const student = await Student.findOne({ account_id: req.user._id });
    if (!student) {
        return next(new AppError('Student profile not found for this account', 404));
    }

    const doubt = await Doubt.create({
        studentId: student._id,
        subject: subject.trim(),
        title: title.trim(),
        description: description.trim(),
        teacherId: teacherId || '',
        teacherName: teacherName || 'Subject Teacher',
        status: 'pending'
    });

    sendResponse(res, 201, 'Doubt submitted successfully', { doubt });
});

exports.updateDoubt = catchAsync(async (req, res, next) => {
    // Privilege Escalation Prevention: Only teachers and mentors can answer doubts
    if (req.user.role !== 'teacher' && req.user.role !== 'mentor') {
        return next(new AppError('Forbidden: Only teachers and mentors can reply to doubts', 403));
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return next(new AppError('Invalid doubt ID format', 400));
    }

    const { reply } = req.body;
    if (!reply || !reply.trim()) {
        return next(new AppError('Reply content is required', 400));
    }

    const doubt = await Doubt.findByIdAndUpdate(
        req.params.id,
        {
            $set: {
                reply: reply.trim(),
                replyAt: new Date(),
                status: 'answered',
                teacherId: req.user.account_id || req.user._id.toString(),
                teacherName: req.user.name || 'Teacher'
            }
        },
        { returnDocument: 'after', runValidators: true }
    );

    if (!doubt) {
        return next(new AppError('Doubt not found', 404));
    }

    sendResponse(res, 200, 'Doubt answered successfully', { doubt });
});

