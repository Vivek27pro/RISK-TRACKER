const mongoose = require('mongoose');
require('dotenv').config();
const Teacher = require('./models/Teacher');
const Mentor = require('./models/Mentor');

async function check() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected successfully!');

        const teacherIdToCheck = '230160107020';
        console.log(`\n--- Checking Teacher ID: ${teacherIdToCheck} ---`);
        
        const existingTeacher = await Teacher.findOne({ teacher_id: teacherIdToCheck }).populate('account_id');
        
        if (existingTeacher) {
            console.log('❌ ALERT: This Teacher ID is ALREADY taken in the database!');
            console.log('Belongs to User Account ID:', existingTeacher.account_id?.account_id);
            console.log('User Email:', existingTeacher.account_id?.email);
            console.log('User Name:', existingTeacher.account_id?.name);
            console.log('\nIf this is you from a previous signup, that is why it fails.');
            console.log('Try using a unique ID (e.g., 230160107021) in the form.');
        } else {
            console.log('✅ Teacher ID is available.');
        }

        const mentorIdToCheck = teacherIdToCheck + '_mentor';
        console.log(`\n--- Checking Mentor ID: ${mentorIdToCheck} ---`);
        const existingMentor = await Mentor.findOne({ mentor_id: mentorIdToCheck });
        if (existingMentor) {
             console.log('❌ ALERT: This Mentor ID is ALREADY taken in the database!');
        } else {
            console.log('✅ Mentor ID is available.');
        }

    } catch (err) {
        console.error('Script Error:', err);
    } finally {
        mongoose.disconnect();
    }
}

check();
