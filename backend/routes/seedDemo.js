const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const PriorityTask = require('../models/PriorityTask');
const FeeNotification = require('../models/FeeNotification');
const { authMiddleware } = require('../middleware/authMiddleware');
const { catchAsync } = require('../utils/errorHandler');

// POST /api/seed-demo
// Seeds example notifications, tasks, and fee alerts for the logged-in student.
// Safe to call multiple times — it clears old demo data first.
router.post('/', authMiddleware, catchAsync(async (req, res) => {
    const accountId = req.user.account_id || req.user.id;

    // Clear old seeded data
    await Notification.deleteMany({ account_id: accountId, _seeded: true });
    await PriorityTask.deleteMany({ account_id: accountId, _seeded: true });
    await FeeNotification.deleteMany({ account_id: accountId, _seeded: true });

    const now = new Date();
    const tomorrow    = new Date(now); tomorrow.setDate(now.getDate() + 1);
    const in2Days     = new Date(now); in2Days.setDate(now.getDate() + 2);
    const in3Days     = new Date(now); in3Days.setDate(now.getDate() + 3);
    const in7Days     = new Date(now); in7Days.setDate(now.getDate() + 7);

    // ── NOTIFICATIONS ────────────────────────────────────────────────────────
    await Notification.insertMany([
        {
            account_id: accountId,
            title: 'Fee Payment Reminder',
            message: 'Please complete your Semester 3 fee payment of ₹4,500 by 20 Mar 2026 to avoid a late fine.',
            sender_name: 'Dr. Patel',
            sender_role: 'mentor',
            type: 'fee',
            priority: 'high',
            isRead: false,
            _seeded: true
        },
        {
            account_id: accountId,
            title: 'Assignment Deadline Alert',
            message: 'Submit Mathematics Lab Record before tomorrow (15 Mar 2026). Late submissions will not be accepted.',
            sender_name: 'Dr. Sharma',
            sender_role: 'teacher',
            type: 'task',
            priority: 'urgent',
            isRead: false,
            _seeded: true
        },
        {
            account_id: accountId,
            title: 'Academic Performance Update',
            message: 'Your mid-semester performance review is ready. Visit the Academic Performance page for details.',
            sender_name: 'Prof. Mehta',
            sender_role: 'teacher',
            type: 'academic',
            priority: 'medium',
            isRead: false,
            _seeded: true
        },
        {
            account_id: accountId,
            title: 'Exam Registration Open',
            message: 'Semester 3 exam registration is now open. Complete registration by 25 Mar 2026.',
            sender_name: 'System',
            sender_role: 'system',
            type: 'academic',
            priority: 'high',
            isRead: true,
            read_at: new Date(now.getTime() - 3600000),
            _seeded: true
        },
        {
            account_id: accountId,
            title: 'Counselling Session Scheduled',
            message: 'A counselling session has been scheduled for 18 Mar 2026 at 11:00 AM. Please attend.',
            sender_name: 'Dr. Patel',
            sender_role: 'mentor',
            type: 'mentor',
            priority: 'medium',
            isRead: true,
            read_at: new Date(now.getTime() - 7200000),
            _seeded: true
        }
    ]);

    // ── PRIORITY TASKS ───────────────────────────────────────────────────────
    await PriorityTask.insertMany([
        {
            account_id: accountId,
            title: 'Mathematics Lab Record',
            description: 'Submit completed lab record before the deadline. Ensure all experiments are documented.',
            priority: 'urgent',
            deadline: tomorrow,
            status: 'pending',
            created_by_name: 'Dr. Sharma',
            _seeded: true
        },
        {
            account_id: accountId,
            title: 'Physics Mid-term Review',
            description: 'Prepare notes and review chapters 1–5 for the mid-term exam.',
            priority: 'high',
            deadline: in2Days,
            status: 'pending',
            created_by_name: 'Prof. Mehta',
            _seeded: true
        },
        {
            account_id: accountId,
            title: 'Exam Registration',
            description: 'Register for Semester 3 end-semester examinations before the portal closes.',
            priority: 'medium',
            deadline: in3Days,
            status: 'pending',
            created_by_name: 'System',
            _seeded: true
        },
        {
            account_id: accountId,
            title: 'Fee Payment Deadline',
            description: 'Complete semester fee payment to avoid a late fine of ₹500.',
            priority: 'high',
            deadline: in7Days,
            status: 'pending',
            created_by_name: 'Dr. Patel',
            _seeded: true
        }
    ]);

    // ── FEE NOTIFICATION ─────────────────────────────────────────────────────
    await FeeNotification.insertMany([
        {
            account_id: accountId,
            semester: 3,
            fee_amount: 4500,
            deadline: in7Days,
            message: 'Have you completed your Semester 3 fee payment of ₹4,500?',
            status: 'active',
            student_response: 'pending',
            created_by_name: 'Dr. Patel',
            _seeded: true
        }
    ]);

    res.status(201).json({
        success: true,
        message: 'Demo data seeded successfully!',
        seeded: {
            notifications: 5,
            priorityTasks: 4,
            feeNotifications: 1
        }
    });
}));

module.exports = router;
