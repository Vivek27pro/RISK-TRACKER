const express = require('express');
const router = express.Router();
const parentController = require('../controllers/parentController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

router.get('/', parentController.getAllParents);
router.post('/', restrictTo('mentor', 'teacher'), parentController.createParent);
router.post('/upload', restrictTo('mentor', 'teacher'), upload.single('file'), parentController.bulkUpload);
router.get('/:id', parentController.getParentById);

module.exports = router;
