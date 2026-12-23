const mongoose = require('mongoose');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Parent = require('../models/Parent');
const Mentor = require('../models/Mentor');
const User = require('../models/User');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.createStudentProfile = catchAsync(async (req, res, next) => {
    const { account_id } = req.user;
    const body = req.body;

    const user = await User.findOne({ account_id }).select('-password');
    if (!user || user.role !== 'student') {
        return next(new AppError('Invalid account or unauthorized role.', 403));
    }

    const { enrollment_no, semester, year, department, gender, contact, address } = body;

    if (!enrollment_no) {
        return next(new AppError('Enrollment number is required.', 400));
    }

    if (!department) {
        return next(new AppError('Department is required.', 400));
    }

    // Check if this enrollment_no is already used by ANOTHER user
    const otherStudent = await Student.findOne({ enrollment_no, account_id: { $ne: user._id } });
    if (otherStudent) {
        return next(new AppError(`Enrollment number "${enrollment_no}" is already registered. Please use a unique enrollment number.`, 400));
    }

    // Try to update the current user's profile, or create if doesn't exist
    const newProfile = await Student.findOneAndUpdate(
        { account_id: user._id },
        { 
            enrollment_no, 
            semester, 
            year, 
            department, 
            gender, 
            contact, 
            address 
        },
        { returnDocument: 'after', upsert: true, runValidators: false }
    );

    res.status(201).json({
        success: true,
        message: 'Student profile created successfully',
        profile: newProfile
    });
});

exports.createTeacherProfile = catchAsync(async (req, res, next) => {
    const body = req.body;

    const user = await User.findById(req.user._id);
    if (!user || user.role !== 'teacher') {
        return next(new AppError('Invalid account or unauthorized role.', 403));
    }

    const { teacher_id, department, contact, address, subjects } = body;
    user.pendingTeacherProfile = {
        teacher_id,
        department,
        contact,
        address,
        subjects: Array.isArray(subjects) ? subjects.map(s => String(s).trim()).filter(Boolean) : []
    };
    await user.save();

    res.status(200).json({
        success: true,
        message: 'Profile submitted and awaiting mentor approval.',
        profile: user.pendingTeacherProfile
    });
});

exports.createParentProfile = catchAsync(async (req, res, next) => {
    const { account_id } = req.user;
    const body = req.body;

    const user = await User.findOne({ account_id }).select('-password');
    if (!user || user.role !== 'parent') {
        return next(new AppError('Invalid account or unauthorized role.', 403));
    }

    const { father_name, mother_name, contact, address, student_enrollment_no } = body;

    let studentId = null;
    if (student_enrollment_no) {
        const student = await Student.findOne({ enrollment_no: student_enrollment_no });
        if (student) studentId = student._id;
    }

    const newProfile = new Parent({
        account_id: user._id, 
        father_name,
        mother_name,
        contact, 
        address,
        student_id: studentId
    });

    await newProfile.save();

    res.status(201).json({
        success: true,
        message: 'Parent profile created successfully',
        profile: newProfile
    });
});

exports.getMe = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id;
    
    const user = await User.findOne({ account_id: accountId }).select('-password');
    if (!user) return next(new AppError('Account not found', 404));

    let profileData = null;

    if (user.role === 'student') {
        profileData = await Student.findOne({ account_id: user._id }).populate('mentor_id');
    } else if (user.role === 'teacher') {
        profileData = await Teacher.findOne({ account_id: user._id });
        if (user.isMentor) {
            const mentorData = await Mentor.findOne({ teacher_id: profileData?._id });
            if (mentorData && profileData) {
                profileData = { ...profileData.toObject(), mentor_details: mentorData };
            }
        }
    } else if (user.role === 'parent') {
        profileData = await Parent.findOne({ account_id: user._id }).populate('student_id');
    }
    // mentor role — teacher with isMentor=true; profile data is their Teacher record
    else if (user.role === 'mentor') {
        profileData = await Teacher.findOne({ account_id: user._id });
    }

    // Return flat { success, user } so frontend can read res.user directly
    res.status(200).json({
        success: true,
        message: 'Profile retrieved',
        user: { ...user.toObject(), profile: profileData }
    });
});


exports.updateProfile = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id || req.user.id;
    const body = req.body;

    const user = await User.findOne({ account_id: accountId }).select('-password');
    if (!user) return next(new AppError('Account not found', 404));

    if (body.name) user.name = body.name;
    await user.save();

    const profileUpdates = {};
    if (body.contact) profileUpdates.contact = body.contact;
    if (body.address) profileUpdates.address = body.address;
    
    if (body.teacher_id) profileUpdates.teacher_id = body.teacher_id;
    if (body.department) profileUpdates.department = body.department;
    if (body.enrollment_no) profileUpdates.enrollment_no = body.enrollment_no;
    if (body.semester) profileUpdates.semester = body.semester;
    if (body.father_name) profileUpdates.father_name = body.father_name;
    if (body.mother_name) profileUpdates.mother_name = body.mother_name;

    if (req.file) {
        profileUpdates.profilePhoto = `/uploads/profile/${req.file.filename}`;
    }

    let updatedProfile = null;

    if (user.role === 'student') {
        updatedProfile = await Student.findOneAndUpdate(
            { account_id: user._id },
            { $set: profileUpdates },
            { returnDocument: 'after', upsert: true }
        );
    } else if (user.role === 'teacher') {
        updatedProfile = await Teacher.findOneAndUpdate(
            { account_id: user._id },
            { $set: profileUpdates },
            { returnDocument: 'after', runValidators: true }
        );
    } else if (user.role === 'parent') {
        updatedProfile = await Parent.findOneAndUpdate(
            { account_id: user._id },
            { $set: profileUpdates },
            { returnDocument: 'after', upsert: true }
        );
    }

    res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        user: {
            ...user.toObject(),
            password: undefined,
            profile: updatedProfile
        }
    });
});
