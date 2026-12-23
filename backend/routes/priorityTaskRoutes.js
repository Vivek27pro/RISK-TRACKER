const express = require('express');
const router = express.Router();
const priorityTaskController = require('../controllers/priorityTaskController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

router.get('/', priorityTaskController.getMyTasks);
router.post('/', restrictTo('mentor', 'teacher'), priorityTaskController.createTask);
router.post('/upload', restrictTo('mentor', 'teacher'), upload.single('file'), priorityTaskController.bulkUpload);
router.put('/update-overdue', restrictTo('mentor', 'teacher'), priorityTaskController.updateOverdueTasks);
router.put('/:id/status', priorityTaskController.updateTaskStatus);

module.exports = router;

