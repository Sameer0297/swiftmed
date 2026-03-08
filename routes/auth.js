const express = require('express');
const router = express.Router();
const { sendOTPController, verifyOTPController, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/send-otp', sendOTPController);
router.post('/verify-otp', verifyOTPController);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;
