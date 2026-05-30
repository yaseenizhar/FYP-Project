const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middlewares/auth');
const { uploadAvatar } = require('../config/cloudinary');

router.get('/profile', protect, userController.getProfile);
router.put('/profile', protect, uploadAvatar, userController.updateProfile);
router.get('/:id', userController.getPublicProfile);

module.exports = router;
