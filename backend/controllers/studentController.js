const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const User = require('../models/User');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const AcademicRecord = require('../models/AcademicRecord');
const Teacher = require('../models/Teacher');
const { catchAsync, AppError } = require('../utils/errorHandler');
const sendResponse = require('../utils/responseHandler');

exports.getAllStudents = catchAsync(async (req, res, next) => {
    const userRole = req.user.role;
    let query = {};

// 1. Teacher/Mentor checking 
    if (userRole === 'teacher' || userRole === 'mentor') {
        const teacherRecord = await Teacher.findOne({ account_id: req.user._id });
        if (!teacherRecord) {return sendResponse(res, 200, 'Students retrieved successfully', { students: [] });
        }
        query = { department: teacherRecord.department };
    }

    else if (userRole === 'student') {
        query = { account_id: req.user._id };
    } else if (userRole === 'parent') {
        const parentRecord = await Parent.findOne({ account_id: req.user._id });
        if (!parentRecord || !parentRecord.student_id) {
            return sendResponse(res, 200, 'No linked students found', { students: [] });
        }
        query = { _id: parentRecord.student_id };
    }

    const students = await Student.find(query)
        .sort({ createdAt: -1 })
        .populate('account_id', 'name email')
        .populate('parent_id mentor_id', '-password');
        
    const studentIds = students.map(s => s._id);
    const allRecords = await AcademicRecord.find({ studentId: { $in: studentIds } });

    const allAttendanceRecords = await AcademicRecord.find({ type: 'attendance' });
    const uniqueClassSessions = new Set(allAttendanceRecords.map(r => `${r.subject}_${r.date}_${r.lectureSlot || 'Lecture 1'}`));
    const totalClassLectures = uniqueClassSessions.size;

    const recordsByStudent = {};
    allRecords.forEach(r => {
        const sId = r.studentId.toString();
        if (!recordsByStudent[sId]) recordsByStudent[sId] = [];
        recordsByStudent[sId].push(r);
    });

    const formattedStudents = [];

    for (const student of students) {
        const records = recordsByStudent[student._id.toString()] || [];
        
        const attendanceRecords = records.filter(r => r.type === 'attendance');
        const attendedCount = attendanceRecords.filter(r => r.status === 'present').length;
        
        let attendance_percent = 0;
        if (totalClassLectures > 0) {
            attendance_percent = Number(((attendedCount / totalClassLectures) * 100).toFixed(2));
        } else {
            const studentTotal = attendanceRecords.length;
            attendance_percent = studentTotal > 0 ? Number(((attendedCount / studentTotal) * 100).toFixed(2)) : 0;
        }

        const uniqueMarks = {};
        records.filter(r => r.type === 'marks').forEach(m => {
            const key = `${m.subject}_${m.examType || 'General'}`;
            uniqueMarks[key] = m;
        });

        let totalMarksSum = 0;
        let obtainedMarksSum = 0;
        Object.values(uniqueMarks).forEach(m => {
            if (m.marksObtained != null && m.totalMarks != null) {
                obtainedMarksSum += m.marksObtained;
                totalMarksSum += m.totalMarks;
            }
        });
        const average_marks = totalMarksSum > 0 ? Math.round((obtainedMarksSum / totalMarksSum) * 100) : 0;

        let risk_level = "Low";
        if (attendance_percent < 60 || average_marks < 50) {
            risk_level = "High";
        } else if (attendance_percent >= 60 && attendance_percent <= 75) {
            risk_level = "Medium";
        }

        const subjectRecordsMap = {};
        const latestMarks = {};

        records.forEach(r => {
            if (r.type === 'attendance') {
                if (!subjectRecordsMap[r.subject]) {
                    subjectRecordsMap[r.subject] = {
                        subject: r.subject,
                        semester: `Sem ${student.semester || 1}`,
                        attended: 0,
                        totalClasses: 0,
                        marksObtained: 0,
                        totalMarks: 0,
                        examType: "General"
                    };
                }
                const subRec = subjectRecordsMap[r.subject];
                subRec.totalClasses += 1;
                if (r.status === 'present') {
                    subRec.attended += 1;
                }
            } else if (r.type === 'marks') {
                const key = `${r.subject}_${r.examType || 'General'}`;
                latestMarks[key] = r;
            }
        });

        Object.values(latestMarks).forEach(r => {
            const key = `${r.subject}_${r.examType || 'General'}`;
            const attRec = subjectRecordsMap[r.subject] || { attended: 0, totalClasses: 0 };
            subjectRecordsMap[key] = {
                subject: r.subject,
                semester: `Sem ${student.semester || 1}`,
                attended: attRec.attended,
                totalClasses: attRec.totalClasses,
                marksObtained: r.marksObtained || 0,
                totalMarks: r.totalMarks || 100,
                examType: r.examType || "General"
            };
        });

        const subjectRecords = Object.values(subjectRecordsMap);

        formattedStudents.push({
            id: student._id,
            ...student.toObject(),
            name: student.account_id?.name || 'Unknown',
            email: student.account_id?.email || 'Unknown',
            attendance_percent,
            average_marks,
            risk_level,
            subjectRecords
        });
    }
    
    sendResponse(res, 200, 'Students retrieved successfully', { students: formattedStudents });
});

exports.getStudentById = catchAsync(async (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return next(new AppError('Invalid student ID format', 400));
    }

    const student = await Student.findById(req.params.id)
        .populate('account_id', 'name email')
        .populate({
            path: 'parent_id',
            populate: { path: 'account_id', select: 'name email' }
        })
        .populate({
            path: 'mentor_id',
            populate: { path: 'account_id', select: 'name' }
        });
    
    if (!student) {
        return next(new AppError('Student not found', 404));
    }

    const userRole = req.user.role;
    const userAccountId = req.user._id.toString();

    if (userRole === 'student') {
        const studentAccountId = (student.account_id?._id || student.account_id)?.toString();
        if (studentAccountId !== userAccountId) {
            return next(new AppError('Forbidden: You are not authorized to view another student\'s profile.', 403));
        }
    } else if (userRole === 'parent') {
        const parentRecord = await Parent.findOne({ account_id: req.user._id });
        if (!parentRecord || !parentRecord.student_id || parentRecord.student_id.toString() !== student._id.toString()) {
            return next(new AppError('Forbidden: You are not authorized to view this student\'s profile.', 403));
        }
    }

    const formattedStudent = {
        ...student.toObject(),
        name: student.account_id?.name || 'Unknown',
        email: student.account_id?.email || 'Unknown',
        father_name: student.parent_id?.father_name || 'Unknown',
        mother_name: student.parent_id?.mother_name || 'Unknown',
        mentor_name: student.mentor_id?.account_id?.name || 'Unknown'
    };

    const records = await AcademicRecord.find({ studentId: req.params.id });
    sendResponse(res, 200, 'Student details retrieved successfully', { student: formattedStudent, records });
});

exports.createStudent = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'mentor'&& req.user.role !== 'teacher') {
        return next(new AppError('Only mentors can create student records directly.', 403));
    }

    const { enrollment_no, name, email, password, department, semester, section, gender, contact, address } = req.body;

    if (!enrollment_no || !name || !email) {
        return next(new AppError('Enrollment number, name, and email are required fields.', 400));
    }

    const userPassword = password && password.trim() ? password.trim() : 'Student@123';

    const existingUser = await User.findOne({ email: email.trim().toLowerCase() });
    if (existingUser) {
        return next(new AppError('A user with this email already exists.', 400));
    }

    const existingStudent = await Student.findOne({ enrollment_no: enrollment_no.trim() });
    if (existingStudent) {
        return next(new AppError(`Enrollment number "${enrollment_no}" is already registered.`, 400));
    }

    const userAccountId = `ACC${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const newUser = new User({
        account_id: userAccountId,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: userPassword,
        role: 'student'
    });
    await newUser.save();

    const newStudent = new Student({
        account_id: newUser._id,
        enrollment_no: enrollment_no.trim(),
        semester: semester ? Number(semester) : 1,
        department: department ? department.trim() : 'Computer Science',
        section: section ? section.trim() : '',
        gender: gender ? gender.trim() : '',
        contact: contact ? contact.trim() : '',
        address: address ? address.trim() : '',
        mentor_id: req.user.role === 'mentor' ? req.user._id : undefined
    });
    await newStudent.save();

    const populatedStudent = await Student.findById(newStudent._id).populate('account_id', 'name email');

    sendResponse(res, 201, 'Student created successfully', {
        student: {
            id: populatedStudent._id,
            ...populatedStudent.toObject(),
            name: newUser.name,
            email: newUser.email,
            attendance_percent: 0,
            average_marks: 0,
            risk_level: 'Low',
            subjectRecords: []
        }
    });
});

exports.updateStudent = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'teacher' && req.user.role !== 'mentor') {
        return next(new AppError('Only teachers and mentors can update student records.', 403));
    }

    const studentId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return next(new AppError('Invalid student ID format', 400));
    }

    const { name, enrollment_no, enrollment_id, studentId: sId, department, semester, section, email, password, contact, address } = req.body;

    const student = await Student.findById(studentId);
    if (!student) {
        return next(new AppError('Student not found', 404));
    }

    if (student.account_id) {
        const userUpdates = {};
        if (name) userUpdates.name = name.trim();
        if (email) userUpdates.email = email.trim().toLowerCase();
        if (password && password.trim() !== '') {
            userUpdates.password = password.trim();
        }
        if (Object.keys(userUpdates).length > 0) {
            await User.findByIdAndUpdate(student.account_id, userUpdates);
        }
    }

    const studentUpdates = {};
    const finalEnrollment = enrollment_no || enrollment_id || sId;
    if (finalEnrollment) studentUpdates.enrollment_no = String(finalEnrollment).trim();
    if (department) studentUpdates.department = department.trim();
    if (semester !== undefined && semester !== '') studentUpdates.semester = Number(semester);
    if (section !== undefined) studentUpdates.section = section.trim();

    const finalContact = contact !== undefined ? contact : phone;
    if (finalContact !== undefined) studentUpdates.contact = String(finalContact).trim();
    if (address !== undefined) studentUpdates.address = address.trim();

    const updatedStudent = await Student.findByIdAndUpdate(studentId, studentUpdates, { new: true, runValidators: true })
        .populate('account_id', 'name email');

    sendResponse(res, 200, 'Student updated successfully', { student: updatedStudent });
});

exports.logMarks = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'teacher' && req.user.role !== 'mentor') {
        return next(new AppError('Forbidden: Only teachers and mentors can log or update marks.', 403));
    }

    const { subject, examType, marksObtained, totalMarks } = req.body;

    if (!subject || !examType || marksObtained === undefined || !totalMarks) {
        return next(new AppError('Subject, exam type, obtained marks, and total marks are required', 400));
    }

    const studentId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(studentId)) {
        return next(new AppError('Invalid student ID format', 400));
    }

    const studentExists = await Student.findById(studentId);
    if (!studentExists) {
        return next(new AppError('Student not found', 404));
    }

    const sanitizedSubject = subject.trim().toLowerCase();
    const sanitizedExamType = examType.trim().toLowerCase();
    const valMarksObtained = Number(marksObtained);
    const valTotalMarks = Number(totalMarks);

    const record = await AcademicRecord.findOneAndUpdate(
        {
            studentId,
            subject: sanitizedSubject,
            examType: sanitizedExamType,
            type: 'marks'
        },
        {
            $set: {
                marksObtained: valMarksObtained,
                totalMarks: valTotalMarks,
                lastUpdated: new Date()
            }
        },
        {
            upsert: true,
            returnDocument: 'after',
            runValidators: true
        }
    );

    const allStudentMarks = await AcademicRecord.find({
        studentId,
        type: 'marks'
    });

    if (allStudentMarks.length > 0) {
        const totalObtained = allStudentMarks.reduce((acc, curr) => acc + (curr.marksObtained || 0), 0);
        const totalPossible = allStudentMarks.reduce((acc, curr) => acc + (curr.totalMarks || 0), 0);

        const newAverage = totalPossible > 0 ? (totalObtained / totalPossible) * 100 : 0;

        await Student.findByIdAndUpdate(studentId, {
            average_marks: Math.round(newAverage)
        });
    }

    sendResponse(res, 201, 'Marks updated and average recalculated successfully', { record });
});

exports.bulkUpload = catchAsync(async (req, res, next) => {
    if (req.user.role !== 'teacher' && req.user.role !== 'mentor') {
        return next(new AppError('Only teachers and mentors can perform bulk student uploads.', 403));
    }

    let records = [];
    if (req.body && Array.isArray(req.body.records)) {
        records = req.body.records;
    } else if (req.body && Array.isArray(req.body)) {
        records = req.body;
    } else if (req.file) {
        const xlsx = require('xlsx');
        const workbook = xlsx.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        records = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
        fs.unlink(req.file.path, () => {});
    }

    if (!records || records.length === 0) {
        return next(new AppError('No valid student records provided in payload or file.', 400));
    }

    const createdStudents = [];
    const errors = [];

    for (let i = 0; i < records.length; i++) {
        const row = records[i];
        const rowNum = i + 1;

        const name = row.name || row['Full Name'] || row.student_name;
        const email = row.email || row['Email'] || row.email_address;
        const enrollment_no = row.enrollment_no || row.studentId || row['Student ID'] || row['Enrollment No'];
        const department = row.department || row['Department'] || 'Computer Science';
        const semester = row.semester || row['Semester'] || 1;
        const section = row.section || row['Section'] || '';
        const gender = row.gender || row['Gender'] || '';
        const contact = row.contact || row.phone || row['Contact'] || row['Phone'] || '';
        const address = row.address || row['Address'] || '';
        const rawPassword = row.password || row['Password'] || 'Student@123';

        if (!name || !email || !enrollment_no) {
            errors.push({ row: rowNum, message: 'Missing required fields: Name, Email, or Enrollment No.' });
            continue;
        }

        const trimmedEmail = String(email).trim().toLowerCase();
        const trimmedEnrollment = String(enrollment_no).trim();

        const existingUser = await User.findOne({ email: trimmedEmail });
        if (existingUser) {
            errors.push({ row: rowNum, message: `Email "${trimmedEmail}" is already registered.` });
            continue;
        }

        const existingStudent = await Student.findOne({ enrollment_no: trimmedEnrollment });
        if (existingStudent) {
            errors.push({ row: rowNum, message: `Enrollment No "${trimmedEnrollment}" is already registered.` });
            continue;
        }

        try {
            const userAccountId = `ACC${Date.now()}_${rowNum}_${Math.floor(Math.random() * 1000)}`;
            const newUser = new User({
                account_id: userAccountId,
                name: String(name).trim(),
                email: trimmedEmail,
                password: String(rawPassword).trim(),
                role: 'student'
            });
            await newUser.save();

            const newStudent = new Student({
                account_id: newUser._id,
                enrollment_no: trimmedEnrollment,
                semester: Number(semester) || 1,
                department: String(department).trim(),
                section: String(section).trim(),
                gender: String(gender).trim(),
                contact: String(contact).trim(),
                address: String(address).trim(),
                mentor_id: req.user.role === 'mentor' ? req.user._id : undefined
            });
            await newStudent.save();

            createdStudents.push({
                id: newStudent._id,
                enrollment_no: newStudent.enrollment_no,
                name: newUser.name,
                email: newUser.email,
                department: newStudent.department,
                semester: newStudent.semester,
                section: newStudent.section
            });
        } catch (err) {
            errors.push({ row: rowNum, message: err.message || 'Database creation failed for this row.' });
        }
    }

    sendResponse(res, 200, `Bulk upload completed. Created ${createdStudents.length} student(s).`, {
        inserted: createdStudents.length,
        failed: errors.length,
        students: createdStudents,
        errors
    });
});

exports.getStudentPerformance = catchAsync(async (req, res, next) => {
    const userRole = req.user.role;
    let query = {};

    if (userRole === 'teacher' || userRole === 'mentor') {
        const teacherRecord = await Teacher.findOne({ account_id: req.user._id });
        if (!teacherRecord) {
            return sendResponse(res, 200, 'Student performance retrieved successfully', { students: [] });
        }
        query = { department: teacherRecord.department };
    }

    else if (userRole === 'student') {
        query = { account_id: req.user._id };
    } else if (userRole === 'parent') {
        const parentRecord = await Parent.findOne({ account_id: req.user._id });
        if (!parentRecord || !parentRecord.student_id) {
            return sendResponse(res, 200, 'Student performance retrieved successfully', { students: [] });
        }
        query = { _id: parentRecord.student_id };
    }

    const students = await Student.find(query).populate('account_id', 'name').limit(50);
    const allAttendanceRecords = await AcademicRecord.find({ type: 'attendance' });
    const uniqueClassSessions = new Set(allAttendanceRecords.map(r => `${r.subject}_${r.date}_${r.lectureSlot || 'Lecture 1'}`));
    const totalClassLectures = uniqueClassSessions.size;
    
    const performanceData = [];

    for (const student of students) {
        const records = await AcademicRecord.find({ studentId: student._id });
        
        const attendanceRecords = records.filter(r => r.type === 'attendance');
        const attendedCount = attendanceRecords.filter(r => r.status === 'present').length;
        
        let attendance_percent = 0;
        if (totalClassLectures > 0) {
            attendance_percent = Number(((attendedCount / totalClassLectures) * 100).toFixed(2));
        } else {
            const studentTotal = attendanceRecords.length;
            attendance_percent = studentTotal > 0 ? Number(((attendedCount / studentTotal) * 100).toFixed(2)) : 0;
        }

        const marksRecords = records.filter(r => r.type === 'marks');
        let totalMarksSum = 0;
        let obtainedMarksSum = 0;
        marksRecords.forEach(m => {
            if (m.marksObtained != null && m.totalMarks != null) {
                obtainedMarksSum += m.marksObtained;
                totalMarksSum += m.totalMarks;
            }
        });
        const average_marks = totalMarksSum > 0 ? Math.round((obtainedMarksSum / totalMarksSum) * 100) : 0;

        let risk_level = "Low";
        if (attendance_percent < 60 || average_marks < 50) {
            risk_level = "High";
        } else if (attendance_percent >= 60 && attendance_percent <= 75) {
            risk_level = "Medium";
        }

        performanceData.push({
            id: student._id,
            name: student.account_id?.name || 'Unknown',
            enrollment_id: student.enrollment_no,
            attendance_percent,
            average_marks,
            risk_level
        });
    }

    sendResponse(res, 200, 'Student performance retrieved successfully', { students: performanceData });
});