const express = require('express');
const router = express.Router();
const doubtController = require('../controllers/doubtController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', doubtController.getAllDoubts);
router.post('/', restrictTo('student'), doubtController.createDoubt);
router.patch('/:id', restrictTo('teacher', 'mentor'), doubtController.updateDoubt);

module.exports = router;

