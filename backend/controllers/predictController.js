const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.predict = catchAsync(async (req, res, next) => {
    const { subject, att, mid, rem } = req.body;

    // Validate inputs
    if (!subject) {
        return next(new AppError('Subject code is required (e.g., DS, OS, DBMS)', 400));
    }
    if (att === undefined || att < 0 || att > 40) {
        return next(new AppError('Attendance must be a number between 0 and 40', 400));
    }
    if (mid === undefined || mid < 0 || mid > 30) {
        return next(new AppError('Midterm marks must be a number between 0 and 30', 400));
    }

    const payload = {
        subject,
        att: Number(att),
        mid: Number(mid),
        rem: rem !== undefined ? Number(rem) : 0
    };

    try {
        // Forward request to Flask microservice on port 5002
        const response = await fetch('http://127.0.0.1:5002/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errText = await response.text();
            return next(new AppError(`ML Flask server error: ${errText}`, response.status));
        }

        const result = await response.json();

        if (result.status === 'success') {
            const predictedGrade = result.predicted_grade;
            
            // Map grade to risk level
            let riskLevel = 'Low';
            let recommendation = 'Doing great! Keep maintaining your academic performance and regular attendance.';

            if (['DD', 'FF'].includes(predictedGrade)) {
                riskLevel = 'High';
                recommendation = 'Critical attention required! High risk of academic failure. Immediate remedial classes and mentor counselling are strongly recommended.';
            } else if (['BC', 'CC', 'CD'].includes(predictedGrade)) {
                riskLevel = 'Medium';
                recommendation = 'Moderate academic risk. Focus on increasing attendance, practice solving mock papers, and clarify doubts with your subject teacher.';
            }

            return sendResponse(res, 200, 'Prediction successful', {
                subject: result.subject,
                predictedGrade,
                riskLevel,
                recommendation
            });
        } else {
            return next(new AppError(result.error || 'Prediction failed', 400));
        }

    } catch (error) {
        if (error.cause && error.cause.code === 'ECONNREFUSED') {
            return next(new AppError('Flask prediction service is not running on port 5002. Please start the Flask server by running: python demo3.py', 503));
        }
        return next(new AppError(`Failed to connect to prediction service: ${error.message}`, 500));
    }
});