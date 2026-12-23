const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
console.log('--- Dotenv Loaded ---');
console.log('URI:', process.env.MONGODB_URI ? 'Exists' : 'MISSING');

const User = require('../models/User');
const Student = require('../models/Student');
const AcademicRecord = require('../models/AcademicRecord');

const connectDB = require('../config/db');

async function seedData() {
    try {
        console.log('--- Calling connectDB ---');
        await connectDB();
        console.log('--- connectDB Finished ---');
        console.log('Database connected.');

        const indexesToDrop = ['studentId_1', 'email_1', 'enrollment_id_1'];
        for (const idx of indexesToDrop) {
            try {
                await Student.collection.dropIndex(idx);
                console.log(`Dropped legacy index ${idx}`);
            } catch (e) {}
        }

        // Clear existing demo data
        console.log('Clearing old test students...');
        await User.deleteMany({ email: { $regex: 'teststudent' } });
        await Student.deleteMany({ enrollment_no: { $regex: 'TEST-' } });
        
        // Find existing test students
        const existingDocs = await Student.find({ enrollment_no: { $regex: 'TEST-' } });
        const existingIds = existingDocs.map(d => d._id);
        if (existingIds.length > 0) {
            await AcademicRecord.deleteMany({ studentId: { $in: existingIds } });
        }

        const subjects = ['DS', 'DF', 'OS', 'PS'];

        const semesters = [1, 2, 3, 4, 5, 6, 7, 8];
        const studentsPerSem = 30;
        let studentIndex = 1;

        for (const sem of semesters) {
            for (let i = 1; i <= studentsPerSem; i++) {
                // Create user
                const user = new User({
                    account_id: `ACC-TEST-${studentIndex}`,
                    name: `Test Student Sem${sem}-${i}`,
                    email: `teststudent${studentIndex}@exam.com`,
                    password: 'password123',
                    role: 'student'
                });
                await user.save();

                // Create student profile
                const student = new Student({
                    account_id: user._id,
                    enrollment_no: `TEST-ENR-${studentIndex}`,
                    semester: sem,
                    section: i % 2 === 0 ? 'A' : 'B'
                });
                await student.save();

                // Randomize attendance and marks to test risk levels
                const attendancePercent = 40 + Math.random() * 60; // 40 to 100%
                const marksPercent = 30 + Math.random() * 70; // 30 to 100%

                const numClasses = 10;
                const classesToAttend = Math.round((attendancePercent / 100) * numClasses);

                let recordsToInsert = [];

                // Attendance records
                for (const sub of subjects) {
                    for (let c = 1; c <= numClasses; c++) {
                        recordsToInsert.push({
                            studentId: student._id,
                            subject: sub,
                            type: 'attendance',
                            date: `2026-03-${String(c).padStart(2, '0')}`,
                            status: c <= classesToAttend ? 'present' : 'absent'
                        });
                    }
                }

                // Mark records
                for (const sub of subjects) {
                    recordsToInsert.push({
                        studentId: student._id,
                        subject: sub,
                        type: 'marks',
                        examType: 'Mid-Term',
                        marksObtained: Math.round(marksPercent),
                        totalMarks: 100
                    });
                }

                // Insert records
                await AcademicRecord.insertMany(recordsToInsert);
                console.log(`Created student [Sem ${sem}] #${i} with attendance ~${Math.round(attendancePercent)}% and marks ~${Math.round(marksPercent)}%`);
                studentIndex++;
            }
        }

        console.log('Mock students and performance data seeded successfully!');
        process.exit(0);

    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

seedData();
