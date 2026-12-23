const mongoose = require('mongoose');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.signupAccount = catchAsync(async (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return next(new AppError('Database connecting, please try again in a few seconds.', 503));
    }

    const { name, password, role, isMentor } = req.body;
    const email = String(req.body.email || '').trim().toLowerCase();

    if (!name || !email || !password || !role) {
        return next(new AppError('Name, email, password, and role are required.', 400));
    }

    // Security check: Students cannot sign up directly. Only teachers and parents can sign up.
    if (role === 'student') {
        return next(new AppError('Students cannot sign up directly. Please contact your mentor or teacher to create your account.', 403));
    }

    if (!['teacher', 'parent'].includes(role)) {
        return next(new AppError('Invalid role specified.', 400));
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        return next(new AppError('User with this email already exists.', 400));
    }

    const newUser = new User({
        account_id: `ACC${Date.now()}`,
        name,
        email,
        password,
        role,
        isMentor: role === 'teacher' ? Boolean(isMentor) : false
    });

    await newUser.save();

    const token = generateToken({ 
        account_id: newUser.account_id, 
        role: newUser.role,
        isMentor: newUser.isMentor
    });

    res.status(201).json({
        success: true,
        message: 'Account created successfully. Proceed to profile setup.',
        token,
        user: { 
            account_id: newUser.account_id,
            name: newUser.name,
            email: newUser.email, 
            role: newUser.role,
            isMentor: newUser.isMentor
        }
    });
});

exports.login = catchAsync(async (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
        return next(new AppError('Database connecting, please try again in a few seconds.', 503));
    }

    const { password } = req.body;
    const email = String(req.body.email || '').trim().toLowerCase();

    if (!email || !password) {
        return next(new AppError('Email and password are required.', 400));
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        return next(new AppError('Invalid email or password.', 401));
    }

    if (!(await user.comparePassword(password))) {
        return next(new AppError('Invalid email or password.', 401));
    }

    const token = generateToken({ 
        account_id: user.account_id, 
        role: user.role, 
        isMentor: user.isMentor 
    });

    res.status(200).json({
        success: true,
        token: token,
        user: { 
            account_id: user.account_id, 
            name: user.name, 
            email: user.email, 
            role: user.role,
            isMentor: user.isMentor
        }
    });
});

exports.getMe = catchAsync(async (req, res, next) => {
    const accountId = req.user.account_id || req.user.id; 
    const user = await User.findOne({ account_id: accountId }) || await User.findById(accountId);
    
    if (!user) return next(new AppError('Account not found', 404));

    sendResponse(res, 200, 'User retrieved', {
        user: { 
            account_id: user.account_id, 
            name: user.name, 
            email: user.email, 
            role: user.role,
            isMentor: user.isMentor
        }
    });
});
