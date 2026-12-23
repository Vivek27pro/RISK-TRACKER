const { AppError } = require('../utils/errorHandler');

/**
 * Global Error Handler Middleware
 * Standardizes all API error responses to: { success: false, message: string, errorCode?: string, details?: any }
 */
module.exports = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';
    let errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
    let errorDetails = null;

    // Log for backend debugging
    console.error(`[${req.method} ${req.originalUrl}] 🚨 Error:`, err.message || err);

    // 1. Handle Mongoose Validation Errors
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(el => el.message);
        err.message = `Validation failed: ${errors.join('. ')}`;
        err.statusCode = 422;
        errorCode = 'VALIDATION_ERROR';
        errorDetails = Object.keys(err.errors).reduce((acc, key) => {
            acc[key] = err.errors[key].message;
            return acc;
        }, {});
    }

    // 2. Handle Mongoose Duplicate Key Error
    if (err.code === 11000) {
        const match = (err.errmsg || err.message || '').match(/(["'])(\\?.)*?\1/);
        const value = match ? match[0].replace(/['"]/g, '') : 'Duplicate field';
        
        // Try to identify which field caused it (e.g. email, teacher_id)
        let field = 'Field';
        if (err.keyPattern) {
            field = Object.keys(err.keyPattern)[0];
            // Make field readable (e.g. teacher_id -> Teacher ID)
            field = field.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        }
        
        err.message = `${field} '${value}' is already registered or in use.`;
        err.statusCode = 409;
        errorCode = 'DUPLICATE_RESOURCE';
    }

    // 3. Handle Invalid JWT
    if (err.name === 'JsonWebTokenError') {
        err.message = 'Invalid or corrupted token. Please log in again.';
        err.statusCode = 401;
        errorCode = 'INVALID_TOKEN';
    }

    // 4. Handle Expired JWT
    if (err.name === 'TokenExpiredError') {
        err.message = 'Your session has expired. Please log in again.';
        err.statusCode = 401;
        errorCode = 'TOKEN_EXPIRED';
    }

    // 5. Handle standard AppErrors
    if (err instanceof AppError) {
        errorCode = err.statusCode === 400 ? 'BAD_REQUEST' :
                    err.statusCode === 401 ? 'UNAUTHORIZED' :
                    err.statusCode === 403 ? 'FORBIDDEN' :
                    err.statusCode === 404 ? 'NOT_FOUND' : 'API_ERROR';
    }

    // Prepare standard response
    const response = {
        success: false,
        message: err.message || 'An unexpected error occurred.',
        errorCode: errorCode,
    };

    if (errorDetails) {
        response.details = errorDetails;
    }

    if (process.env.NODE_ENV === 'development') {
        response.stack = err.stack;
    }

    // Send response (hide raw message for 500s in production if not operational)
    if (process.env.NODE_ENV === 'production' && !err.isOperational && err.statusCode === 500) {
        response.message = 'Server is temporarily unavailable. Please try again later.';
        console.error('💥 FATAL ERROR:', err);
    }

    res.status(err.statusCode).json(response);
};
