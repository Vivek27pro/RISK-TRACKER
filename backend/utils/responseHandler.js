/**
 * Standardized API Response structure
 * Ensures all responses adhere to this structure:
 * { success: boolean, message: string, data: object }
 */

const sendResponse = (res, statusCode, message, data = null) => {
    res.status(statusCode).json({
        success: statusCode >= 200 && statusCode < 300,
        message,
        ...(data && { data }) // Only include data field if it's not null
    });
};

module.exports = sendResponse;
