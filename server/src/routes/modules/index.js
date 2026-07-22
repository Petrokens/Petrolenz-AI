/**
 * Petrolenz 8 product-module API routers.
 *
 * Document modules (1–5): multipart process reports
 * Chat modules (6–8): authenticated AI chat
 */
const qcController = require('../../controllers/qcControllerStub');
const { createDocumentModuleRouter } = require('./createDocumentModuleRouter');
const { createChatModuleRouter } = require('./createChatModuleRouter');

const ECI_SYSTEM_PROMPT =
  'You are Petrolenz ECI (Engineering Copilot Intelligence). Provide discipline-aware engineering guidance for EPC projects. Be precise, cite uncertainty, and structure answers clearly.';

const PCI_SYSTEM_PROMPT =
  'You are Petrolenz PCI (Project Controls Intelligence). Analyze schedule, progress, cost, EVA (SPI/CPI), forecasts, and recovery options for EPC projects. Be quantitative when data allows.';

const PRI_SYSTEM_PROMPT =
  'You are Petrolenz PRI (Project Risk Intelligence). Identify, rank, and cascade project risks; give 30/60/90-day early warnings and management actions for EPC programs.';

/** 1. QA/QC — Document Quality Intelligence */
const qaqcRouter = createDocumentModuleRouter({
  workflow: 'qaqc',
  listHistory: qcController.getProcessReportHistory,
  extraRoutes: (router) => {
    const verifyToken = require('../../middleware/verifyToken');
    router.get('/dashboard-stats', verifyToken, qcController.getReportDashboardStats);
  },
});

/** 2. TBE & TQ — Technical Evaluation Intelligence */
const tbeTqRouter = createDocumentModuleRouter({
  workflow: 'tbe_tq',
  listHistory: qcController.getTbeReportHistory,
});

/** 3. CDI — Cross Document Intelligence */
const cdiRouter = createDocumentModuleRouter({
  workflow: 'cross_doc',
  listHistory: qcController.getCrossDocReportHistory,
  extraRoutes: (router) => {
    const verifyToken = require('../../middleware/verifyToken');
    router.get('/dashboard', verifyToken, qcController.getCrossDocDashboard);
  },
});

/** 4. CRI — Construction Review Intelligence */
const criRouter = createDocumentModuleRouter({
  workflow: 'constructability',
  listHistory: qcController.getConstructabilityReportHistory,
});

/** 5. RII — Revision Impact Intelligence */
const riiRouter = createDocumentModuleRouter({
  workflow: 'revision_impact',
  listHistory: qcController.getRevisionImpactReportHistory,
});

/** 6. ECI — Engineering Copilot */
const eciRouter = createChatModuleRouter({
  moduleKey: 'eci',
  defaultSystemPrompt: ECI_SYSTEM_PROMPT,
});

/** 7. PCI — Project Controls Intelligence */
const pciRouter = createChatModuleRouter({
  moduleKey: 'pci',
  defaultSystemPrompt: PCI_SYSTEM_PROMPT,
});

/** 8. PRI — Project Risk Intelligence */
const priRouter = createChatModuleRouter({
  moduleKey: 'pri',
  defaultSystemPrompt: PRI_SYSTEM_PROMPT,
});

module.exports = {
  qaqcRouter,
  tbeTqRouter,
  cdiRouter,
  criRouter,
  riiRouter,
  eciRouter,
  pciRouter,
  priRouter,
};
