const mongoose = require('mongoose');
const AcademicRecord = require('../models/AcademicRecord');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

// @desc    Get all attendance records (with role-scoped query)
// @route   GET /api/v1/attendance
// @access  Private
exports.getAttendance = catchAsync(async (req, res, next) => {
    const { studentId, subject, date } = req.query;
    const userRole = req.user.role;
    const query = { type: 'attendance' };

    // Scope query based on authenticated user identity
    if (userRole === 'student') {
        const student = await Student.findOne({ account_id: req.user._id });
        if (!student) {
            return sendResponse(res, 200, 'Attendance retrieved successfully', { records: [] });
        }
        query.studentId = student._id;
    } else if (userRole === 'parent') {
        const parent = await Parent.findOne({ account_id: req.user._id });
        if (!parent || !parent.student_id) {
            return sendResponse(res, 200, 'Attendance retrieved successfully', { records: [] });
        }
        query.studentId = parent.student_id;
    } else {
        if (studentId && mongoose.Types.ObjectId.isValid(studentId)) {
            query.studentId = studentId;
        }
    }

    if (subject) query.subject = subject.trim().toLowerCase();
    if (date) query.date = date;

    const records = await AcademicRecord.find(query)
        .populate('studentId', 'enrollment_no');
        
    sendResponse(res, 200, 'Attendance retrieved successfully', { records });
});

// @desc    Log or update attendance for a student
// @route   POST /api/v1/attendance/:id
// @access  Private (Teacher / Mentor only)
exports.logAttendance = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'teacher' && req.user.role !== 'mentor') {
        return next(new AppError('Forbidden: Only teachers and mentors can log attendance', 403));
    }

    const studentId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return next(new AppError('Invalid student ID format', 400));
    }

    const studentExists = await Student.findById(studentId);
    if (!studentExists) {
        return next(new AppError('Student not found', 404));
    }

    const { subject, date, status, remarks, lectureSlot } = req.body;

    if (!subject || !date || !status) {
        return next(new AppError('Subject, date, and status are required', 400));
    }

    if (!['present', 'absent', 'late'].includes(status)) {
        return next(new AppError('Status must be present, absent, or late', 400));
    }

    const sanitizedSubject = subject.trim().toLowerCase();
    const sanitizedLectureSlot = lectureSlot ? String(lectureSlot).trim() : 'Lecture 1';

    // Added lectureSlot into filter query to prevent overwriting same-date multiple slots
    const record = await AcademicRecord.findOneAndUpdate(
        {
            studentId,
            subject: sanitizedSubject,
            date,
            lectureSlot: sanitizedLectureSlot,
            type: 'attendance'
        },
        {
            $set: {
                status,
                remarks: remarks || '',
                lastUpdated: new Date()
            }
        },
        {
            upsert: true,
            returnDocument: 'after',
            runValidators: true
        }
    );

    sendResponse(res, 201, 'Attendance logged successfully', record);
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'teacher' && req.user.role !== 'mentor') {
        return next(new AppError('Forbidden: Only teachers and mentors can upload attendance.', 403));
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
        return next(new AppError('No valid attendance records provided.', 400));
    }

    const createdRecords = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const targetIdentifier = row.studentId || row.enrollment_no || row.student_id || row['Student ID'] || row['Enrollment No'];
        const subject = row.subject || row['Subject'];
        const date = row.date || row['Date'] || new Date().toISOString().split('T')[0];
        const lectureSlot = row.lectureSlot || row['Lecture Slot'] || 'Lecture 1';
        const status = (row.status || row['Status'] || 'present').toLowerCase();
        const remarks = row.remarks || row['Remarks'] || '';

        if (!targetIdentifier || !subject) {
            errors.push({ row: rowNum, message: 'Missing required fields: Student ID or Subject.' });
            continue;
        }

        if (!['present', 'absent', 'late'].includes(status)) {
            errors.push({ row: rowNum, message: `Invalid status "${status}". Must be present, absent, or late.` });
            continue;
        }

        let studentDoc = null;
        if (mongoose.Types.ObjectId.isValid(targetIdentifier)) {
            studentDoc = await Student.findById(targetIdentifier);
        }
        if (!studentDoc) {
            studentDoc = await Student.findOne({ enrollment_no: String(targetIdentifier).trim() });
        }

        if (!studentDoc) {
            errors.push({ row: rowNum, message: `Student matching "${targetIdentifier}" was not found.` });
            continue;
        }

        try {
            const rec = await AcademicRecord.findOneAndUpdate(
                {
                    studentId: studentDoc._id,
                    subject: String(subject).trim().toLowerCase(),
                    date: String(date).trim(),
                    lectureSlot: String(lectureSlot).trim(),
                    type: 'attendance'
                },
                {
                    $set: {
                        status,
                        remarks: String(remarks).trim(),
                        lastUpdated: new Date()
                    }
                },
                {
                    upsert: true,
                    returnDocument: 'after',
                    runValidators: true
                }
            );
            createdRecords.push(rec);
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Creation failed for this row.' });
        }
    }

    sendResponse(res, 200, `Bulk upload completed. Logged attendance for ${createdRecords.length} record(s).`, {
        inserted: createdRecords.length,
        failed: errors.length,
        records: createdRecords,
        errors
    });
});