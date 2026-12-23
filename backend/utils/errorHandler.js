/**
 * AppError class for expected application errors (validation, auth failures, etc.)
 */
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Wrapper to cleanly catch async errors and pass them to global error middleware.
 * Eliminates the need for traditional try-catch blocks in controllers.
 */
const catchAsync = fn => {
    return (req, res, next) => {
        return fn(req, res, next).catch(next);
    };
};

module.exports = {
    AppError,
    catchAsync
};
