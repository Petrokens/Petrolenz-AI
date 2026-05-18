const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();
const MAX_FILE_SIZE_BYTES = 80 * 1024 * 1024; // 80 MB

const BLOCKED_EXTENSIONS = new Set([
  '.exe',
  '.msi',
  '.bat',
  '.cmd',
  '.com',
  '.scr',
  '.ps1',
  '.vbs',
  '.jar',
  '.dll',
  '.reg',
]);

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname || '').toLowerCase();
  if (BLOCKED_EXTENSIONS.has(extension)) {
    return cb(new Error('Executable files are not allowed.'), false);
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

module.exports = upload;
