const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { catchAsync, AppError } = require('../utils/errorHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

exports.authMiddleware = catchAsync(async (req, res, next) => {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return next(new AppError('You are not logged in! Please log in to get access.', 401));
    }

    let decoded;
    try {
        decoded = jwt.verify(token, JWT_SECRET);
    } catch (err) {
        return next(new AppError('Invalid or expired token. Please log in again.', 401));
    }

    const currentUser = await User.findOne({ account_id: decoded.account_id }).select('-password');

    if (!currentUser) {
        return next(new AppError('The user belonging to this token no longer exists.', 401));
    }

    if (!currentUser.isActive) {
        return next(new AppError('Your account has been deactivated. Please contact support.', 401));
    }

    req.user = currentUser;
    next();
});

exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return next(new AppError('You do not have permission to perform this action', 403));
        }
        next();
    };
};
