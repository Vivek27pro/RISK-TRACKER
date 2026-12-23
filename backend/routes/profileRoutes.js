const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

router.use(authMiddleware);

router.get('/me', profileController.getMe);
router.put('/update', upload.single('profilePhoto'), profileController.updateProfile);

router.post('/student', restrictTo('student'), profileController.createStudentProfile);
router.post('/teacher', restrictTo('teacher'), profileController.createTeacherProfile);
router.post('/parent', restrictTo('parent'), profileController.createParentProfile);

module.exports = router;

