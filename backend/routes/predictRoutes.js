const express = require('express');
const router = express.Router();
const predictController = require('../controllers/predictController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', predictController.predict);

module.exports = router;