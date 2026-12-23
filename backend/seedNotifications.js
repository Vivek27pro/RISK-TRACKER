/**
 * seedNotifications.js
 * Run: node seedNotifications.js <ACCOUNT_ID>
 * Seeds example notifications, priority tasks, and fee notifications
 * for a given account_id (the student's MongoDB account _id string).
 *
 * Example:
 *   node seedNotifications.js 65f1a2b3c4d5e6f7a8b9c0d1
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Notification = require('./models/Notification');
const PriorityTask = require('./models/PriorityTask');
const FeeNotification = require('./models/FeeNotification');

const accountId = process.argv[2];
if (!accountId) {
    console.error('Usage: node seedNotifications.js <ACCOUNT_ID>');
    console.error('Get your account ID from MongoDB or by calling GET /api/me after login.');
    process.exit(1);
}

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set in .env');
    process.exit(1);
}

async function seed() {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear old seed data for this account
    await Notification.deleteMany({ account_id: accountId, sender_name: { $in: ['Dr. Patel', 'Prof. Mehta', 'System', 'Dr. Sharma'] } });
    await PriorityTask.deleteMany({ account_id: accountId });
    await FeeNotification.deleteMany({ account_id: accountId });

    const now = new Date();
    const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
    const in2Days = new Date(now); in2Days.setDate(now.getDate() + 2);
    const in3Days = new Date(now); in3Days.setDate(now.getDate() + 3);
    const in7Days = new Date(now); in7Days.setDate(now.getDate() + 7);
    const in20Days = new Date(now); in20Days.setDate(now.getDate() + 20);

    // ── NOTIFICATIONS ─────────────────────────────────────────────────────────
    const notifications = await Notification.insertMany([
        {
            account_id: accountId,
            title: 'Fee Payment Reminder',
            message: 'Please complete your semester fee payment by 20 Mar 2026 to avoid a late fine.',
            sender_name: 'Dr. Patel',
            sender_role: 'mentor',
            type: 'fee',
            priority: 'high',
            isRead: false
        },
        {
            account_id: accountId,
            title: 'Assignment Deadline Alert',
            message: 'Submit Mathematics Lab Record before tomorrow (15 Mar 2026). Late submissions will not be accepted.',
            sender_name: 'Dr. Sharma',
            sender_role: 'teacher',
            type: 'task',
            priority: 'urgent',
            isRead: false
        },
        {
            account_id: accountId,
            title: 'Academic Performance Update',
            message: 'Your mid-semester performance review is ready. Visit the Academic Performance page for details.',
            sender_name: 'Prof. Mehta',
            sender_role: 'teacher',
            type: 'academic',
            priority: 'medium',
            isRead: false
        },
        {
            account_id: accountId,
            title: 'Exam Registration Open',
            message: 'Semester 3 exam registration is now open. Complete your registration by 25 Mar 2026.',
            sender_name: 'System',
            sender_role: 'system',
            type: 'academic',
            priority: 'high',
            isRead: true,
            read_at: new Date(now.getTime() - 3600000)
        },
        {
            account_id: accountId,
            title: 'Counselling Session Scheduled',
            message: 'A counselling session has been scheduled for you on 18 Mar 2026 at 11:00 AM. Please attend.',
            sender_name: 'Dr. Patel',
            sender_role: 'mentor',
            type: 'mentor',
            priority: 'medium',
            isRead: true,
            read_at: new Date(now.getTime() - 7200000)
        }
    ]);

    // ── PRIORITY TASKS ────────────────────────────────────────────────────────
    const tasks = await PriorityTask.insertMany([
        {
            account_id: accountId,
            title: 'Mathematics Lab Record',
            description: 'Submit completed lab record before the deadline. Ensure all experiments are documented.',
            priority: 'urgent',
            deadline: tomorrow,
            status: 'pending',
            created_by: 'teacher_id_001',
            created_by_name: 'Dr. Sharma'
        },
        {
            account_id: accountId,
            title: 'Physics Mid-term Review',
            description: 'Prepare notes and review chapters 1–5 for the mid-term exam.',
            priority: 'high',
            deadline: in2Days,
            status: 'pending',
            created_by: 'teacher_id_002',
            created_by_name: 'Prof. Mehta'
        },
        {
            account_id: accountId,
            title: 'Fee Payment Deadline',
            description: 'Complete semester fee payment to avoid a late fine of ₹500.',
            priority: 'high',
            deadline: in7Days,
            status: 'pending',
            created_by: 'mentor_id_001',
            created_by_name: 'Dr. Patel'
        },
        {
            account_id: accountId,
            title: 'Exam Registration',
            description: 'Register for Semester 3 end-semester examinations.',
            priority: 'medium',
            deadline: in3Days,
            status: 'pending',
            created_by: 'system',
            created_by_name: 'System'
        }
    ]);

    // ── FEE NOTIFICATION ──────────────────────────────────────────────────────
    const feeNotifications = await FeeNotification.insertMany([
        {
            account_id: accountId,
            semester: 3,
            fee_amount: 4500,
            deadline: in7Days,
            message: 'Have you completed your Semester 3 fee payment of ₹4,500?',
            status: 'active',
            student_response: 'pending',
            created_by: 'mentor_id_001',
            created_by_name: 'Dr. Patel'
        }
    ]);

    console.log(`\n✅ Seeded successfully for account: ${accountId}`);
    console.log(`   🔔 Notifications: ${notifications.length} (${notifications.filter(n => !n.isRead).length} unread)`);
    console.log(`   📋 Priority Tasks: ${tasks.length}`);
    console.log(`   💳 Fee Notifications: ${feeNotifications.length}`);
    console.log('\nOpen http://localhost:3000 and log in as this student to see the data!');

    await mongoose.disconnect();
}

seed().catch(err => {
    console.error('Seed failed:', err.message);
    process.exit(1);
});
