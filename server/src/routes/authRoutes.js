const express = require('express');
const router = express.Router();
const auth = require('../controllers/authController');
const rateLimit = require('express-rate-limit');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many login attempts. Please try again after 15 minutes.',
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many reset requests. Please try again later.',
});

// Registration: admin-only unless AUTH_ALLOW_PUBLIC_REGISTER=true (e.g. local bootstrap)
if (process.env.AUTH_ALLOW_PUBLIC_REGISTER === 'true') {
  router.post('/register', auth.register);
} else {
  router.post('/register', verifyToken, requireRole([1]), auth.register);
}

// Public routes
router.post('/login', loginLimiter, auth.login);
router.post('/forgot-password', forgotPasswordLimiter, auth.forgotPassword);
router.post('/reset-password', auth.resetPassword);

// Logout uses the httpOnly refresh cookie only (access token may be expired)
router.post('/logout', auth.logout);
router.post('/refresh', auth.refresh); // Optional to protect with token

module.exports = router;
