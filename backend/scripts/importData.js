const mongoose = require('mongoose');
const XLSX = require('xlsx');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Mark = require('../models/Mark');

const connectDB = require('../config/db');

async function importData() {
    try {
        await connectDB();
        console.log('Database connected.');

        // Attempt to find student_dataset.xlsx in the root of backend
        const filePath = path.join(__dirname, '../student_dataset.xlsx');
        console.log(`Reading Excel file from: ${filePath}`);
        
        let workbook;
        try {
            workbook = XLSX.readFile(filePath);
        } catch (error) {
            console.error(`Could not read file at ${filePath}. Please make sure 'student_dataset.xlsx' is in the backend directory.`);
            process.exit(1);
        }

        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(sheet);
        console.log(`Successfully parsed ${data.length} rows from Excel.`);

        // 1. Prepare Students
        const studentsToInsert = [];
        const enrollmentsSet = new Set();

        data.forEach(row => {
            const enrollString = String(row.Enroll).trim();
            if(!enrollmentsSet.has(enrollString)) {
                studentsToInsert.push({
                    name: row.NAME || 'Unknown',
                    enrollment_id: enrollString,
                    semester: 3,
                    section: "A"
                });
                enrollmentsSet.add(enrollString);
            }
        });

        console.log(`Prepared ${studentsToInsert.length} unique students to insert.`);

        console.log('Inserting Students in batches...');
        const batchSize = 5000;
        let insertedStudentsCount = 0;

        for (let i = 0; i < studentsToInsert.length; i += batchSize) {
            const batch = studentsToInsert.slice(i, i + batchSize);
            try {
                // ordered: false avoids failing the whole batch if there's a duplicate
                await Student.insertMany(batch, { ordered: false });
                insertedStudentsCount += batch.length; // Approximate, ignoring duplicates
            } catch (err) {
                // Some documents might have failed (e.g., duplicate enrollment_id)
                if (err.insertedDocs) {
                    insertedStudentsCount += err.insertedDocs.length;
                }
            }
            console.log(`Processed students batch ${Math.floor(i/batchSize) + 1}`);
        }

        console.log('Fetching inserted students to map IDs for relations...');
        const allEnrollments = Array.from(enrollmentsSet);
        const dbStudents = await Student.find({ enrollment_id: { $in: allEnrollments } }).select('_id enrollment_id');
        
        const studentMap = {};
        for (const s of dbStudents) {
            studentMap[s.enrollment_id] = s._id;
        }

        // 2. Prepare Attendance & Marks
        console.log('Preparing Attendance and Marks records...');
        const subjects = ['DS', 'DF', 'OS', 'PS', 'IC', 'DBMS'];
        const attendancesToInsert = [];
        const marksToInsert = [];

        data.forEach(row => {
            const enrollmentId = String(row.Enroll).trim();
            const studentId = studentMap[enrollmentId];

            if (!studentId) return;

            subjects.forEach(sub => {
                // Attendance
                if (row[`AT_${sub}`] !== undefined) {
                    attendancesToInsert.push({
                        student_id: studentId,
                        subject: sub,
                        attendance_percent: Number(row[`AT_${sub}`])
                    });
                }

                // Marks
                const hasMid = row[`MID_${sub}`] !== undefined;
                const hasRemid = row[`REMID_${sub}`] !== undefined;
                const hasGrade = row[`GRADE_${sub}`] !== undefined;

                if (hasMid || hasRemid || hasGrade) {
                    marksToInsert.push({
                        student_id: studentId,
                        subject: sub,
                        mid_marks: hasMid ? Number(row[`MID_${sub}`]) : null,
                        remedial_marks: hasRemid ? Number(row[`REMID_${sub}`]) : null,
                        grade: hasGrade ? String(row[`GRADE_${sub}`]) : null
                    });
                }
            });
        });

        console.log(`Found ${attendancesToInsert.length} attendance records and ${marksToInsert.length} mark records to insert.`);

        // Insert Attendance in batches
        console.log('Inserting Attendance in batches...');
        let insertedAttendanceCount = 0;
        for (let i = 0; i < attendancesToInsert.length; i += batchSize) {
            const batch = attendancesToInsert.slice(i, i + batchSize);
            try {
                await Attendance.insertMany(batch, { ordered: false });
                insertedAttendanceCount += batch.length;
            } catch (err) {
                if (err.insertedDocs) insertedAttendanceCount += err.insertedDocs.length;
            }
        }
        console.log(`Finished inserting Attendance.`);

        // Insert Marks in batches
        console.log('Inserting Marks in batches...');
        let insertedMarksCount = 0;
        for (let i = 0; i < marksToInsert.length; i += batchSize) {
            const batch = marksToInsert.slice(i, i + batchSize);
            try {
                await Mark.insertMany(batch, { ordered: false });
                insertedMarksCount += batch.length;
            } catch (err) {
                if (err.insertedDocs) insertedMarksCount += err.insertedDocs.length;
            }
        }
        console.log(`Finished inserting Marks.`);

        console.log('=== DATA IMPORT SUMMARY ===');
        console.log(`Students processed: ${allEnrollments.length}`);
        console.log(`Students currently in DB for this batch: ${dbStudents.length}`);
        console.log(`Attendance records inserted: ≈${insertedAttendanceCount}`);
        console.log(`Marks records inserted: ≈${insertedMarksCount}`);
        console.log('===========================');

        process.exit(0);
    } catch (error) {
        console.error('Error importing data:', error);
        process.exit(1);
    }
}

importData();
