const User = require('../models/User');
const Teacher = require('../models/Teacher');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.getAllTeachers = catchAsync(async (req, res, next) => {
    const teachers = await Teacher.find().populate('account_id', '-password');
   const validTeachers = teachers.filter(t => t.account_id != null);
    sendResponse(res, 200, 'Teachers retrieved successfully', { teachers: validTeachers });
});

exports.getTeacherById = catchAsync(async (req, res, next) => {
    const teacher = await Teacher.findById(req.params.id).populate('account_id', '-password');
    if (!teacher) return next(new AppError('Teacher not found', 404));
    sendResponse(res, 200, 'Teacher retrieved successfully', { teacher });
});

exports.createTeacher = catchAsync(async (req, res, next) => {
    // Teachers may create faculty only when their account is marked as a mentor.
    if (req.user.role !== 'mentor' && !(req.user.role === 'teacher' && req.user.isMentor)) {
        return next(new AppError('Forbidden: You do not have permission to perform this action.', 403));
    }

    const { email, teacher_id, department, subject, semester, contact, address } = req.body;

    if (!email || !teacher_id) {
        return next(new AppError('Email and Teacher ID are required fields.', 400));
    }

    const trimmedEmail = String(email).trim().toLowerCase();
    const trimmedTeacherId = String(teacher_id).trim();

    // Compare normalized values so accounts created before email normalization
    // (for example with uppercase letters or surrounding whitespace) still match.
    const existingUser = await User.findOne({
        $expr: {
            $eq: [
                { $toLower: { $trim: { input: '$email' } } },
                trimmedEmail
            ]
        }
    });
    if (!existingUser) {
        return next(new AppError(`No account found for ${trimmedEmail}. Ask the teacher to sign up first.`, 404));
    }

    if (existingUser.role !== 'teacher') {
        return next(new AppError('This account is not registered as a teacher.', 400));
    }

    const existingTeacher = await Teacher.findOne({
        $or: [{ teacher_id: trimmedTeacherId }, { account_id: existingUser._id }]
    });
    if (existingTeacher) {
        return next(new AppError('A Teacher profile already exists for this account or Teacher ID.', 400));
    }

    const subjectsList = [];
    if (subject) {
        subjectsList.push({
            subject_name: subject.trim(),
            semester: semester ? Number(semester) : 1
        });
    }

    const newTeacher = new Teacher({
        account_id: existingUser._id,
        teacher_id: trimmedTeacherId,
        department: department ? department.trim() : 'Computer Science',
        subjects: subjectsList,
        contact: contact ? contact.trim() : '',
        address: address ? address.trim() : ''
    });
    await newTeacher.save();

    existingUser.pendingTeacherProfile = undefined;
    await existingUser.save();

    const populatedTeacher = await Teacher.findById(newTeacher._id).populate('account_id', '-password');
    sendResponse(res, 201, 'Teacher created successfullyTeacher profile created and linked successfully', { teacher: populatedTeacher });
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'mentor'&& req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only mentors can perform bulk teacher uploads.', 403));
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
        return next(new AppError('No valid teacher records provided.', 400));
    }

    const createdTeachers = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const name = row.name || row['Full Name'] || row.teacher_name;
        const email = row.email || row['Email'];
        const teacher_id = row.teacher_id || row.teacherId || row['Teacher ID'] || `TCH${Date.now()}${i}`;
        const department = row.department || row['Department'] || 'Computer Science';
        const subject = row.subject || row['Subject'] || '';
        const semester = row.semester || row['Semester'] || 1;
        const rawPassword = row.password || row['Password'] || 'Teacher@123';

        if (!name || !email) {
            errors.push({ row: rowNum, message: 'Missing required fields: Name or Email.' });
            continue;
        }

        const trimmedEmail = String(email).trim().toLowerCase();
        const trimmedTeacherId = String(teacher_id).trim();

        const existingUser = await User.findOne({ email: trimmedEmail });
        if (existingUser) {
            errors.push({ row: rowNum, message: `Email "${trimmedEmail}" is already registered.` });
            continue;
        }

        const existingTeacher = await Teacher.findOne({ teacher_id: trimmedTeacherId });
        if (existingTeacher) {
            errors.push({ row: rowNum, message: `Teacher ID "${trimmedTeacherId}" is already registered.` });
            continue;
        }

        try {
            const userAccountId = `ACC_TCH_${Date.now()}_${rowNum}_${Math.floor(Math.random() * 1000)}`;
            const newUser = new User({
                account_id: userAccountId,
                name: String(name).trim(),
                email: trimmedEmail,
                password: String(rawPassword).trim(),
                role: 'teacher'
            });
            await newUser.save();

            const newTeacher = new Teacher({
                account_id: newUser._id,
                teacher_id: trimmedTeacherId,
                department: String(department).trim(),
                subjects: subject ? [{ subject_name: String(subject).trim(), semester: Number(semester) || 1 }] : [],
                contact: row.contact ? String(row.contact).trim() : '',
                address: row.address ? String(row.address).trim() : ''
            });
            await newTeacher.save();

            createdTeachers.push({
                id: newTeacher._id,
                teacher_id: newTeacher.teacher_id,
                name: newUser.name,
                email: newUser.email,
                department: newTeacher.department
            });
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Creation failed for this row.' });
        }
    }

    sendResponse(res, 200, `Bulk upload completed. Created ${createdTeachers.length} teacher(s).`, {
        inserted: createdTeachers.length,
        failed: errors.length,
        teachers: createdTeachers,
        errors
    });
});
