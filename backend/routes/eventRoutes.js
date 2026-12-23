const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

router.get('/', eventController.getAllEvents);
router.post('/', restrictTo('mentor', 'teacher'), eventController.createEvent);
router.post('/upload', restrictTo('mentor', 'teacher'), upload.single('file'), eventController.bulkUpload);

module.exports = router;

