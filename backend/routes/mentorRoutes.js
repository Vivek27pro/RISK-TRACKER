const express = require('express');
const router = express.Router();
const mentorController = require('../controllers/mentorController');
const { authMiddleware } = require('../middleware/authMiddleware');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

router.use(authMiddleware);

// Strict Security Middleware: Checking if user is actually a Mentor
router.use((req, res, next) => {
    if (req.user.role !== 'mentor' && !req.user.isMentor) {
        return res.status(403).json({
            success: false,
            message: 'Forbidden: Access restricted to mentors only.'
        });
    }
    next();
});

router.get('/', mentorController.getAllMentors);
router.post('/', mentorController.createMentor);
router.post('/upload', upload.single('file'), mentorController.bulkUpload);
router.get('/:id', mentorController.getMentorById);

module.exports = router;