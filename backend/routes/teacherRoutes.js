const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

router.get('/', teacherController.getAllTeachers);
router.post('/', restrictTo('mentor', 'teacher'), teacherController.createTeacher);
router.post('/upload', restrictTo('mentor', 'teacher'), upload.single('file'), teacherController.bulkUpload);
router.get('/:id', teacherController.getTeacherById);

module.exports = router;
