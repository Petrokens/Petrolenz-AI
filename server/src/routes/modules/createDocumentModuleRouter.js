const express = require('express');
const multer = require('multer');
const qcController = require('../../controllers/qcControllerStub');
const upload = require('../../middleware/upload');
const verifyToken = require('../../middleware/verifyToken');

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

function forceWorkflow(workflow) {
  return (req, _res, next) => {
    req.body = req.body || {};
    req.body.workflow = workflow;
    next();
  };
}

const uploadFields = upload.fields([
  { name: 'mainDocument', maxCount: 15 },
  { name: 'supportDocument', maxCount: 35 },
]);

/**
 * Shared document-intelligence routes for one Petrolenz module.
 * @param {object} opts
 * @param {string} opts.workflow - qaqc | tbe_tq | cross_doc | constructability | revision_impact
 * @param {Function} opts.listHistory - controller for GET /reports
 * @param {Function} [opts.extraRoutes] - optional (router) => void
 */
function createDocumentModuleRouter({ workflow, listHistory, extraRoutes }) {
  const router = express.Router();

  router.post(
    '/process-report',
    verifyToken,
    uploadFields,
    handleProcessReportUpload,
    forceWorkflow(workflow),
    qcController.generateProcessReport
  );

  router.post(
    '/process-report/stream',
    verifyToken,
    uploadFields,
    handleProcessReportUpload,
    forceWorkflow(workflow),
    qcController.generateProcessReportStream
  );

  router.get('/reports', verifyToken, listHistory);
  router.get('/reports/:id', verifyToken, qcController.getProcessReportById);
  router.patch('/reports/:id', verifyToken, qcController.updateProcessReport);
  router.delete('/reports/:id', verifyToken, qcController.deleteProcessReport);
  router.get('/reports/:id/download', qcController.downloadProcessReport);

  if (typeof extraRoutes === 'function') {
    extraRoutes(router);
  }

  return router;
}

module.exports = {
  createDocumentModuleRouter,
  forceWorkflow,
};
