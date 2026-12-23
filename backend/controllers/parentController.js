const mongoose = require('mongoose');
const Parent = require('../models/Parent');
const Student = require('../models/Student');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.getAllParents = catchAsync(async (req, res, next) => {
    const userRole = req.user.role;
    let query = {};

    // IDOR / BOLA Prevention: Scope query to authenticated user's access boundaries
    if (userRole === 'parent') {
        query = { account_id: req.user._id };
    } else if (userRole === 'student') {
        const student = await Student.findOne({ account_id: req.user._id });
        if (!student) {
            return sendResponse(res, 200, 'Parents retrieved successfully', { parents: [] });
        }
        query = { student_id: student._id };
    }
    // Teachers and mentors can view parent directory

    const parents = await Parent.find(query).populate('account_id student_id', '-password');
    sendResponse(res, 200, 'Parents retrieved successfully', { parents });
});

exports.getParentById = catchAsync(async (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return next(new AppError('Invalid parent ID format', 400));
    }

    const parent = await Parent.findById(req.params.id).populate('account_id student_id', '-password');
    if (!parent) return next(new AppError('Parent not found', 404));

    // IDOR check
    const userRole = req.user.role;
    if (userRole === 'parent') {
        const parentAccountId = (parent.account_id?._id || parent.account_id)?.toString();
        if (parentAccountId !== req.user._id.toString()) {
            return next(new AppError('Forbidden: You are not authorized to view another parent\'s record', 403));
        }
    } else if (userRole === 'student') {
        const student = await Student.findOne({ account_id: req.user._id });
        if (!student || !parent.student_id || parent.student_id._id.toString() !== student._id.toString()) {
            return next(new AppError('Forbidden: You are not authorized to view this parent record', 403));
        }
    }

    sendResponse(res, 200, 'Parent retrieved successfully', { parent });
});

const User = require('../models/User');

exports.createParent = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only teachers and mentors can create parent accounts.', 403));
    }

    const { name, email, password, father_name, mother_name, contact, address, enrollment_no } = req.body;

    if (!name || !email) {
        return next(new AppError('Name and email are required fields.', 400));
    }

    const trimmedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: trimmedEmail });
    if (existingUser) {
        return next(new AppError(`User with email "${trimmedEmail}" already exists.`, 400));
    }

    let linkedStudent = null;
    if (enrollment_no) {
        linkedStudent = await Student.findOne({ enrollment_no: enrollment_no.trim() });
    }

    const userAccountId = `ACC_PRN_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const userPassword = password && password.trim() ? password.trim() : 'Parent@123';

    const newUser = new User({
        account_id: userAccountId,
        name: name.trim(),
        email: trimmedEmail,
        password: userPassword,
        role: 'parent'
    });
    await newUser.save();

    const newParent = new Parent({
        account_id: newUser._id,
        father_name: father_name ? father_name.trim() : name.trim(),
        mother_name: mother_name ? mother_name.trim() : '',
        contact: contact ? contact.trim() : '',
        address: address ? address.trim() : '',
        student_id: linkedStudent ? linkedStudent._id : undefined
    });
    await newParent.save();

    if (linkedStudent) {
        await Student.findByIdAndUpdate(linkedStudent._id, { parent_id: newParent._id });
    }

    const populatedParent = await Parent.findById(newParent._id).populate('account_id student_id', '-password');
    sendResponse(res, 201, 'Parent created successfully', { parent: populatedParent });
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'mentor' && req.user.role !== 'teacher') {
        return next(new AppError('Forbidden: Only teachers and mentors can perform bulk uploads.', 403));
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
        return next(new AppError('No valid parent records provided.', 400));
    }

    const createdParents = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const name = row.name || row['Parent Name'] || row['Full Name'] || row.father_name;
        const email = row.email || row['Email'];
        const enrollment_no = row.enrollment_no || row.studentId || row['Student Enrollment No'] || row['Student ID'];
        const father_name = row.father_name || row['Father Name'] || name;
        const mother_name = row.mother_name || row['Mother Name'] || '';
        const contact = row.contact || row.phone || row['Contact'] || row['Phone'] || '';
        const address = row.address || row['Address'] || '';
        const rawPassword = row.password || row['Password'] || 'Parent@123';

        if (!name || !email) {
            errors.push({ row: rowNum, message: 'Missing required fields: Name or Email.' });
            continue;
        }

        const trimmedEmail = String(email).trim().toLowerCase();
        const existingUser = await User.findOne({ email: trimmedEmail });
        if (existingUser) {
            errors.push({ row: rowNum, message: `Email "${trimmedEmail}" is already registered.` });
            continue;
        }

        let linkedStudent = null;
        if (enrollment_no) {
            linkedStudent = await Student.findOne({ enrollment_no: String(enrollment_no).trim() });
        }

        try {
            const userAccountId = `ACC_PRN_${Date.now()}_${rowNum}_${Math.floor(Math.random() * 1000)}`;
            const newUser = new User({
                account_id: userAccountId,
                name: String(name).trim(),
                email: trimmedEmail,
                password: String(rawPassword).trim(),
                role: 'parent'
            });
            await newUser.save();

            const newParent = new Parent({
                account_id: newUser._id,
                father_name: String(father_name).trim(),
                mother_name: String(mother_name).trim(),
                contact: String(contact).trim(),
                address: String(address).trim(),
                student_id: linkedStudent ? linkedStudent._id : undefined
            });
            await newParent.save();

            if (linkedStudent) {
                await Student.findByIdAndUpdate(linkedStudent._id, { parent_id: newParent._id });
            }

            createdParents.push({
                id: newParent._id,
                name: newUser.name,
                email: newUser.email,
                linkedStudent: linkedStudent ? linkedStudent.enrollment_no : null
            });
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Creation failed for this row.' });
        }
    }

    sendResponse(res, 200, `Bulk upload completed. Created ${createdParents.length} parent record(s).`, {
        inserted: createdParents.length,
        failed: errors.length,
        parents: createdParents,
        errors
    });
});

