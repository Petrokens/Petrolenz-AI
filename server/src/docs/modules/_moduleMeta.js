/**
 * Shared product-module copy for OpenAPI tags / summaries.
 * Short lines align with docs/modules/short-content/all-modules-short-content.md
 */
module.exports = {
  '1. QA/QC': {
    title: 'QA/QC — Document Quality Check',
    short:
      'Checks project documents in 3 levels — general check, deep technical check, and ~4K rule-based check — then gives a scored structured report for the client.',
    basePath: '/api/qaqc',
  },
  '2. TBE & TQ': {
    title: 'TBE & TQ — Vendor Bid Evaluation',
    short:
      'Compares vendor bids against project requirements, shows match gaps, creates TQ/CQ questions, and gives a clear vendor recommendation report.',
    basePath: '/api/tbe-tq',
  },
  '3. CDI (Cross-Doc)': {
    title: 'CDI — Cross Document Check',
    short:
      'Checks if related project documents match each other and finds tag, size, and data mismatches before they become big issues.',
    basePath: '/api/cdi',
  },
  '4. CRI (Constructability)': {
    title: 'CRI — Construction Readiness Check',
    short:
      'Checks drawings and packages for site buildability — access, crane, welding space, maintenance path, and brownfield risks — before work starts.',
    basePath: '/api/cri',
  },
  '5. RII (Revision Impact)': {
    title: 'RII — Revision Impact Check',
    short:
      'Compares old vs new document revision, lists what changed, and shows which teams, drawings, and materials are affected.',
    basePath: '/api/rii',
  },
  '6. ECI (Engineering Copilot)': {
    title: 'ECI — Engineering AI Assistant',
    short:
      'A smart engineering chat assistant for questions, design review, troubleshooting, decisions, and draft writing across disciplines.',
    basePath: '/api/eci',
  },
  '7. PCI (Project Controls)': {
    title: 'PCI — Project Progress & Controls Assistant',
    short:
      'Helps check schedule health, real progress, cost performance, and recovery actions for clear project controls updates.',
    basePath: '/api/pci',
  },
  '8. PRI (Project Risk)': {
    title: 'PRI — Project Risk Assistant',
    short:
      'Finds top project risks, shows how they can spread, and gives early warnings with clear action plans for management.',
    basePath: '/api/pri',
  },
};
