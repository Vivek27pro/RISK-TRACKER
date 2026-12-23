const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const mentorRoutes = require('./routes/mentorRoutes');
const parentRoutes = require('./routes/parentRoutes');
const profileRoutes = require('./routes/profileRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const materialRoutes = require('./routes/materialRoutes');
const doubtRoutes = require('./routes/doubtRoutes');
const eventRoutes = require('./routes/eventRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const priorityTaskRoutes = require('./routes/priorityTaskRoutes');
const feeNotificationRoutes = require('./routes/feeNotificationRoutes');
const seedDemoRoutes = require('./routes/seedDemo');
const predictRoutes = require('./routes/predictRoutes');

const errorMiddleware = require('./middleware/errorMiddleware');
const { AppError } = require('./utils/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Rate Limiting (Disabled for development/testing)
/*
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000, // Increased for testing
    message: { success: false, message: 'Too many requests, please try again later.' }
});
app.use('/api', apiLimiter);

const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 100, // Increased for testing
    message: { success: false, message: 'Too many login attempts, please try again in an hour.' }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/signup', authLimiter);
*/

// Serve uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Database Connection
connectDB().then(() => {
    const mongoose = require('mongoose');

    // Clean up legacy unique email indexes on sub-profile collections
    const profileCollections = ['teachers', 'students', 'parents', 'mentors'];
    profileCollections.forEach(coll => {
        mongoose.connection.db.collection(coll).dropIndex('email_1').then(() => {
            console.log(`[DB CLEANUP] Successfully dropped legacy unique 'email_1' index from '${coll}' collection.`);
        }).catch(err => {
            // Silently catch errors like "IndexNotFound" (code 27)
            if (err.code !== 27 && err.codeName !== 'IndexNotFound') {
                // Ignore or log silently
            }
        });
    });

    const AcademicRecord = require('./models/AcademicRecord');
    AcademicRecord.find({ type: 'marks' }).then(async (records) => {
        const groups = {};
        records.forEach(r => {
            const key = `${r.studentId}_${r.subject}_${r.examType || 'General'}`;
            if (!groups[key]) groups[key] = [];
            groups[key].push(r);
        });
        let deletedCount = 0;
        for (const key of Object.keys(groups)) {
            const list = groups[key];
            if (list.length > 1) {
                list.sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
                const deleteIds = list.slice(1).map(item => item._id);
                await AcademicRecord.deleteMany({ _id: { $in: deleteIds } });
                deletedCount += deleteIds.length;
            }
        }
        if (deletedCount > 0) {
            console.log(`[DEDUPLICATOR] Successfully removed ${deletedCount} duplicate marks records!`);
        }
    }).catch(err => console.error('[DEDUPLICATOR] Error:', err));
});

// API Routes — versioned under /api/v1
const v1 = express.Router();
v1.use('/auth', authRoutes);
v1.use('/profile', profileRoutes);
v1.use('/students', studentRoutes);
v1.use('/teachers', teacherRoutes);
v1.use('/mentors', mentorRoutes);
v1.use('/parents', parentRoutes);
v1.use('/attendance', attendanceRoutes);
v1.use('/materials', materialRoutes);
v1.use('/doubts', doubtRoutes);
v1.use('/events', eventRoutes);
v1.use('/notifications', notificationRoutes);
v1.use('/tasks', priorityTaskRoutes);           // renamed from priority-tasks
v1.use('/fee-notifications', feeNotificationRoutes);
v1.use('/seed-demo', seedDemoRoutes);
v1.use('/predictions', predictRoutes);           // renamed from predict
app.use('/api/v1', v1);

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running'
    });
});

// 404 Handler
app.use((req, res, next) => {
    next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handler
app.use(errorMiddleware);

const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = server;
