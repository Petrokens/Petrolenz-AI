const express = require('express');
const verifyToken = require('../middleware/verifyToken');
const aiController = require('../controllers/aiController');

const router = express.Router();

router.post('/chat', verifyToken, aiController.chat);

module.exports = router;
