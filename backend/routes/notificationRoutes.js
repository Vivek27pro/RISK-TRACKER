const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

router.get('/', notificationController.getNotifications);
router.put('/read', notificationController.markAsRead);
router.put('/:id/read', notificationController.markOneAsRead);
router.post('/', restrictTo('teacher', 'mentor'), notificationController.createNotification);
router.post('/upload', restrictTo('teacher', 'mentor'), upload.single('file'), notificationController.bulkUpload);

module.exports = router;

