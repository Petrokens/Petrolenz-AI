const express = require('express');
const rateLimit = require('express-rate-limit');
const { submitDemoRequest } = require('../controllers/demoRequestController');

const router = express.Router();

const demoRequestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many demo requests. Please try again later.',
  },
});

router.post('/', demoRequestLimiter, submitDemoRequest);

module.exports = router;
