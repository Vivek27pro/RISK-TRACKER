const Mentor = require('../models/Mentor');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.getAllMentors = catchAsync(async (req, res, next) => {
    const mentors = await Mentor.find().populate({
        path: 'teacher_id',
        populate: { path: 'account_id', select: '-password' }
    });
    sendResponse(res, 200, 'Mentors retrieved successfully', { mentors });
});

exports.getMentorById = catchAsync(async (req, res, next) => {
    const mentor = await Mentor.findById(req.params.id).populate({
        path: 'teacher_id',
        populate: { path: 'account_id', select: '-password' }
    });
    if (!mentor) return next(new AppError('Mentor not found', 404));
    sendResponse(res, 200, 'Mentor retrieved successfully', { mentor });
});

const User = require('../models/User');
const Teacher = require('../models/Teacher');

exports.createMentor = catchAsync(async (req, res, next) => {
    const { name, email, password, mentor_id, teacher_id, mentor_semesters, department } = req.body;

    if (!name || !email || !mentor_id) {
        return next(new AppError('Name, email, and mentor_id are required fields.', 400));
    }

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedMentorId = mentor_id.trim();

    const existingMentor = await Mentor.findOne({ mentor_id: trimmedMentorId });
    if (existingMentor) {
        return next(new AppError(`Mentor ID "${trimmedMentorId}" is already registered.`, 400));
    }

    let teacherObj = null;
    if (teacher_id && mongoose.Types.ObjectId.isValid(teacher_id)) {
        teacherObj = await Teacher.findById(teacher_id);
    }

    if (!teacherObj) {
        // Create teacher account & profile for this mentor if not provided
        let existingUser = await User.findOne({ email: trimmedEmail });
        if (!existingUser) {
            const userAccountId = `ACC_MNT_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
            const userPassword = password && password.trim() ? password.trim() : 'Mentor@123';
            existingUser = new User({
                account_id: userAccountId,
                name: name.trim(),
                email: trimmedEmail,
                password: userPassword,
                role: 'teacher',
                isMentor: true
            });
            await existingUser.save();
        } else {
            await User.findByIdAndUpdate(existingUser._id, { isMentor: true });
        }

        let existingTeacher = await Teacher.findOne({ account_id: existingUser._id });
        if (!existingTeacher) {
            existingTeacher = new Teacher({
                account_id: existingUser._id,
                teacher_id: `TCH_${trimmedMentorId}`,
                department: department ? department.trim() : 'Computer Science'
            });
            await existingTeacher.save();
        }
        teacherObj = existingTeacher;
    }

    const semList = Array.isArray(mentor_semesters) ? mentor_semesters.map(Number) : [1];

    const newMentor = new Mentor({
        teacher_id: teacherObj._id,
        mentor_id: trimmedMentorId,
        mentor_semesters: semList
    });
    await newMentor.save();

    const populatedMentor = await Mentor.findById(newMentor._id).populate({
        path: 'teacher_id',
        populate: { path: 'account_id', select: '-password' }
    });

    sendResponse(res, 201, 'Mentor created successfully', { mentor: populatedMentor });
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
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
        return next(new AppError('No valid mentor records provided.', 400));
    }

    const createdMentors = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const name = row.name || row['Full Name'] || row.mentor_name;
        const email = row.email || row['Email'];
        const mentor_id = row.mentor_id || row.mentorId || row['Mentor ID'] || `MNT${Date.now()}${i}`;
        const department = row.department || row['Department'] || 'Computer Science';
        const rawPassword = row.password || row['Password'] || 'Mentor@123';

        if (!name || !email) {
            errors.push({ row: rowNum, message: 'Missing required fields: Name or Email.' });
            continue;
        }

        const trimmedEmail = String(email).trim().toLowerCase();
        const trimmedMentorId = String(mentor_id).trim();

        const existingMentor = await Mentor.findOne({ mentor_id: trimmedMentorId });
        if (existingMentor) {
            errors.push({ row: rowNum, message: `Mentor ID "${trimmedMentorId}" is already registered.` });
            continue;
        }

        try {
            let existingUser = await User.findOne({ email: trimmedEmail });
            if (!existingUser) {
                const userAccountId = `ACC_MNT_${Date.now()}_${rowNum}_${Math.floor(Math.random() * 1000)}`;
                existingUser = new User({
                    account_id: userAccountId,
                    name: String(name).trim(),
                    email: trimmedEmail,
                    password: String(rawPassword).trim(),
                    role: 'teacher',
                    isMentor: true
                });
                await existingUser.save();
            } else {
                await User.findByIdAndUpdate(existingUser._id, { isMentor: true });
            }

            let existingTeacher = await Teacher.findOne({ account_id: existingUser._id });
            if (!existingTeacher) {
                existingTeacher = new Teacher({
                    account_id: existingUser._id,
                    teacher_id: `TCH_${trimmedMentorId}`,
                    department: String(department).trim()
                });
                await existingTeacher.save();
            }

            const newMentor = new Mentor({
                teacher_id: existingTeacher._id,
                mentor_id: trimmedMentorId,
                mentor_semesters: [1, 2, 3, 4, 5, 6, 7, 8]
            });
            await newMentor.save();

            createdMentors.push({
                id: newMentor._id,
                mentor_id: newMentor.mentor_id,
                name: existingUser.name,
                email: existingUser.email
            });
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Creation failed for this row.' });
        }
    }

    sendResponse(res, 200, `Bulk upload completed. Created ${createdMentors.length} mentor record(s).`, {
        inserted: createdMentors.length,
        failed: errors.length,
        mentors: createdMentors,
        errors
    });
});
