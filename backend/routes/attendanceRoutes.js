const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.get('/', authMiddleware, attendanceController.getAttendance);
router.post('/upload', authMiddleware, restrictTo('teacher', 'mentor'), upload.single('file'), attendanceController.bulkUpload);
router.post('/:id', authMiddleware, restrictTo('teacher', 'mentor'), attendanceController.logAttendance);

module.exports = router;

