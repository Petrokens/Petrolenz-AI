const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();
const MAX_FILE_SIZE_BYTES = 80 * 1024 * 1024; // 80 MB

const allowedMimeTypes = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  'application/rtf',
  'application/acad',
  'application/x-acad',
  'application/autocad_dwg',
  'image/vnd.dwg',
  'application/dxf',
  'image/vnd.dxf',
]);

const allowedExtensions = new Set([
  '.pdf',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
  '.ppt',
  '.pptx',
  '.txt',
  '.csv',
  '.rtf',
  '.dwg',
  '.dxf',
]);

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname || '').toLowerCase();
  const mime = String(file.mimetype || '').toLowerCase();
  const isAllowed = allowedMimeTypes.has(mime) || allowedExtensions.has(extension);

  if (isAllowed) {
    return cb(null, true);
  }

  return cb(new Error('Unsupported file type. Allowed: PDF, Word, Excel, PowerPoint, TXT, CSV, DWG, DXF.'), false);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

module.exports = upload;
