const upload = require('../middleware/upload');

// Reuse our shared multer config (memoryStorage + type filter).
// This keeps the route import stable: { uploadMiddleware, handleUpload }.
const uploadMiddleware = upload.single('file');

async function handleUpload(req, res) {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: 'No file uploaded. Use multipart/form-data field "file".' });
  }

  return res.status(200).json({
    message: 'File uploaded (stored in memory for this request).',
    file: {
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    },
  });
}

module.exports = { uploadMiddleware, handleUpload };

