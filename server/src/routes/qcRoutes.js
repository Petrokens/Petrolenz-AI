const express = require('express');
const router = express.Router();
const qcController = require('../controllers/qcControllerStub');
const upload = require('../middleware/upload');
const verifyToken = require('../middleware/verifyToken');

router.post('/analyze', upload.any(), qcController.evaluateChecklist);
router.post('/checklist-review', upload.single('file'), qcController.reviewChecklistDetail);
router.post(
  '/process-report',
  verifyToken,
  upload.fields([
    { name: 'mainDocument', maxCount: 15 },
    { name: 'supportDocument', maxCount: 35 },
  ]),
  qcController.generateProcessReport,
);
router.post(
  '/process-report/stream',
  verifyToken,
  upload.fields([
    { name: 'mainDocument', maxCount: 15 },
    { name: 'supportDocument', maxCount: 35 },
  ]),
  qcController.generateProcessReportStream,
);
router.get('/history', verifyToken, qcController.getProcessReportHistory);
router.get('/tbe-reports', verifyToken, qcController.getTbeReportHistory);
router.patch('/process-report/:id', verifyToken, qcController.updateProcessReport);
router.delete('/process-report/:id', verifyToken, qcController.deleteProcessReport);
router.get('/process-report/:id', verifyToken, qcController.getProcessReportById);
router.get('/process-report/:id/download', qcController.downloadProcessReport);

module.exports = router;
