const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

router.get('/', studentController.getAllStudents);
router.post('/', restrictTo('teacher', 'mentor'), studentController.createStudent);
router.get('/performance', studentController.getStudentPerformance);
router.post('/upload', restrictTo('teacher', 'mentor'), upload.single('file'), studentController.bulkUpload);
router.put('/:id', restrictTo('teacher', 'mentor'), studentController.updateStudent);
router.get('/:id', studentController.getStudentById);
router.post('/:id/marks', restrictTo('teacher', 'mentor'), studentController.logMarks);

module.exports = router;