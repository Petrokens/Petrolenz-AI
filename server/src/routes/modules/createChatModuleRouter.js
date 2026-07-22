const express = require('express');
const verifyToken = require('../../middleware/verifyToken');
const aiController = require('../../controllers/aiController');

/**
 * Chat copilot router for ECI / PCI / PRI.
 * @param {object} opts
 * @param {string} opts.moduleKey
 * @param {string} opts.defaultSystemPrompt
 */
function createChatModuleRouter({ moduleKey, defaultSystemPrompt }) {
  const router = express.Router();

  router.post(
    '/chat',
    verifyToken,
    (req, _res, next) => {
      req.body = req.body || {};
      req.body.module = moduleKey;
      if (!String(req.body.systemPrompt || '').trim()) {
        req.body.systemPrompt = defaultSystemPrompt;
      }
      next();
    },
    aiController.chat
  );

  return router;
}

module.exports = { createChatModuleRouter };
