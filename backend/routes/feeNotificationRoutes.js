const express = require('express');
const router = express.Router();
const feeNotificationController = require('../controllers/feeNotificationController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

router.get('/', feeNotificationController.getStudentFeeNotifications);
router.post('/', restrictTo('mentor', 'teacher'), feeNotificationController.createFeeNotification);
router.post('/upload', restrictTo('mentor', 'teacher'), upload.single('file'), feeNotificationController.bulkUpload);
router.put('/:id/respond', feeNotificationController.respondToFeeConfirmation);

module.exports = router;

