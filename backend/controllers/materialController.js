const StudyMaterial = require('../models/StudyMaterial');
const Teacher = require('../models/Teacher');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.getAllMaterials = catchAsync(async (req, res, next) => {
    const materials = await StudyMaterial.find().populate('teacherId', 'name');
    sendResponse(res, 200, 'Study materials retrieved successfully', { materials });
});

exports.createMaterial = catchAsync(async (req, res, next) => {
    // Only teachers and mentors can upload materials
    if (req.user.role !== 'teacher' && req.user.role !== 'mentor') {
        return next(new AppError('Forbidden: Only teachers and mentors can upload study materials', 403));
    }

    const { title, subject, description, videoLinks, fileUrl, difficulty, duration } = req.body;
    if (!title || !subject || !description) {
        return next(new AppError('Title, subject, and description are required', 400));
    }

    // Derive teacherId strictly from authenticated user
    let teacherProfile = await Teacher.findOne({ account_id: req.user._id });
    const teacherId = teacherProfile ? teacherProfile._id : req.user._id;

    const material = await StudyMaterial.create({
        teacherId,
        title: title.trim(),
        subject: subject.trim(),
        description: description.trim(),
        videoLinks: Array.isArray(videoLinks) ? videoLinks : [],
        fileUrl: fileUrl || '',
        difficulty: difficulty || 'Intermediate',
        duration: duration || ''
    });

    sendResponse(res, 201, 'Study material created successfully', { material });
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'teacher' && req.user.role !== 'mentor') {
        return next(new AppError('Forbidden: Only teachers and mentors can perform bulk material uploads.', 403));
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
        return next(new AppError('No valid study material records provided.', 400));
    }

    let teacherProfile = await Teacher.findOne({ account_id: req.user._id });
    const teacherId = teacherProfile ? teacherProfile._id : req.user._id;

    const createdMaterials = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const title = row.title || row['Title'] || row['Material Title'];
        const subject = row.subject || row['Subject'];
        const description = row.description || row['Description'] || '';
        const difficulty = row.difficulty || row['Difficulty'] || 'Intermediate';
        const duration = row.duration || row['Duration'] || '';
        const fileUrl = row.fileUrl || row.pdfLink || row['File URL'] || '';

        if (!title || !subject) {
            errors.push({ row: rowNum, message: 'Missing required fields: Title or Subject.' });
            continue;
        }

        try {
            const material = await StudyMaterial.create({
                teacherId,
                title: String(title).trim(),
                subject: String(subject).trim(),
                description: String(description).trim() || 'No description provided',
                videoLinks: [],
                fileUrl: String(fileUrl).trim(),
                difficulty: ['Beginner', 'Intermediate', 'Advanced'].includes(difficulty) ? difficulty : 'Intermediate',
                duration: String(duration).trim()
            });
            createdMaterials.push(material);
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Creation failed for this row.' });
        }
    }

    sendResponse(res, 200, `Bulk upload completed. Created ${createdMaterials.length} material(s).`, {
        inserted: createdMaterials.length,
        failed: errors.length,
        materials: createdMaterials,
        errors
    });
});

