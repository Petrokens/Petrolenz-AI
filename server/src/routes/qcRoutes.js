const express = require('express');
const multer = require('multer');
const router = express.Router();
const qcController = require('../controllers/qcControllerStub');
const upload = require('../middleware/upload');
const verifyToken = require('../middleware/verifyToken');

function handleProcessReportUpload(err, req, res, next) {
  if (!err) return next();
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'A file exceeds the 80 MB limit. Remove or split large files.' });
    }
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error:
          'Too many files in one request. Use at most 15 main + 35 support documents (50 total per package).',
      });
    }
    return res.status(400).json({ error: err.message || 'File upload failed.' });
  }
  return res.status(400).json({ error: err.message || 'File upload failed.' });
}

router.post('/analyze', upload.any(), qcController.evaluateChecklist);
router.post('/checklist-review', upload.single('file'), qcController.reviewChecklistDetail);
router.post(
  '/process-report',
  verifyToken,
  upload.fields([
    { name: 'mainDocument', maxCount: 15 },
    { name: 'supportDocument', maxCount: 35 },
  ]),
  handleProcessReportUpload,
  qcController.generateProcessReport,
);
router.post(
  '/process-report/stream',
  verifyToken,
  upload.fields([
    { name: 'mainDocument', maxCount: 15 },
    { name: 'supportDocument', maxCount: 35 },
  ]),
  handleProcessReportUpload,
  qcController.generateProcessReportStream,
);
router.get('/history', verifyToken, qcController.getProcessReportHistory);
router.get('/dashboard-stats', verifyToken, qcController.getReportDashboardStats);
router.get('/tbe-reports', verifyToken, qcController.getTbeReportHistory);
router.get('/cross-doc-reports', verifyToken, qcController.getCrossDocReportHistory);
router.get('/constructability-reports', verifyToken, qcController.getConstructabilityReportHistory);
router.get('/revision-impact-reports', verifyToken, qcController.getRevisionImpactReportHistory);
router.get('/cross-doc-dashboard', verifyToken, qcController.getCrossDocDashboard);
router.patch('/process-report/:id', verifyToken, qcController.updateProcessReport);
router.delete('/process-report/:id', verifyToken, qcController.deleteProcessReport);
router.get('/process-report/:id', verifyToken, qcController.getProcessReportById);
router.get('/process-report/:id/download', qcController.downloadProcessReport);

module.exports = router;
