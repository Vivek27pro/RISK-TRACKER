
const mongoose = require('mongoose');
require('dotenv').config();
const Student = require('./models/Student');
const { getStudentPerformance } = require('./controllers/studentController');

async function verify() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const req = {};
        const res = {
            status: (code) => ({
                json: (data) => {
                    console.log('Response Status:', code);
                    if (data.success && data.data.students.length > 0) {
                        const firstStudent = data.data.students[0];
                        console.log('First student sample:', {
                            id: firstStudent.id,
                            _id: firstStudent._id,
                            name: firstStudent.name
                        });
                        if (firstStudent.id) {
                            console.log('VERIFICATION SUCCESS: id field present');
                        } else {
                            console.log('VERIFICATION FAILED: id field missing');
                        }
                    } else {
                        console.log('No students found or request failed:', data.message);
                    }
                }
            })
        };
        const next = (err) => console.error('Next called with error:', err);

        await getStudentPerformance(req, res, next);
        
        await mongoose.connection.close();
    } catch (err) {
        console.error('Verification error:', err);
    }
}

verify();
