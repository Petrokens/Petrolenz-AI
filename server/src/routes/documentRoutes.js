const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadMiddleware, handleUpload } = require('../controllers/documentController');
const verifyToken = require('../middleware/verifyToken');

router.post(
  '/upload',
  verifyToken,
  uploadMiddleware,
  handleUpload,
  (err, req, res, next) => {
    if (!err) return next();
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum allowed size is 80 MB.' });
    }
    return res.status(400).json({ error: err.message || 'File upload failed.' });
  }
);

module.exports = router;
