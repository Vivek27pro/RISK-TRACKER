const express = require('express');
const router = express.Router();
const materialController = require('../controllers/materialController');
const { authMiddleware, restrictTo } = require('../middleware/authMiddleware');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

router.get('/', materialController.getAllMaterials);
router.post('/', restrictTo('teacher', 'mentor'), materialController.createMaterial);
router.post('/upload', restrictTo('teacher', 'mentor'), upload.single('file'), materialController.bulkUpload);

module.exports = router;

