const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate, requireFeature } = require('../middleware/auth');

// Public routes
router.post('/register', requireFeature('ENABLE_LOGIN'), authController.register);
router.post('/login', requireFeature('ENABLE_LOGIN'), authController.login);
router.post('/request-otp', requireFeature('ENABLE_LOGIN'), authController.requestOTP);
router.post('/verify-otp', requireFeature('ENABLE_LOGIN'), authController.verifyOTP);
router.post('/social-login', requireFeature('ENABLE_LOGIN'), authController.socialLogin);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Protected routes
router.get('/me', authenticate, authController.getMe);
router.put('/profile', authenticate, authController.updateProfile);

module.exports = router;
