const WORKSPACE_SUFFIX = ' | Petrolenz AI Workspace';
const ROBOTS = 'noindex, nofollow';

function ws(path, title, description, keywords) {
  return {
    title: `${title}${WORKSPACE_SUFFIX}`,
    description,
    keywords,
    path,
    robots: ROBOTS,
    includeGlobalSchema: false,
  };
}

const PROFILE_SEO = ws(
  '/dashboard/profile',
  'Profile',
  'View and update your Petrolenz AI workspace profile, contact details, and account preferences.',
  'Petrolenz profile, workspace account, user settings',
);

/** Single-segment QA/QC routes (not checklist detail). */
const QA_QC_STATIC_SEGMENTS = new Set([
  'process',
  'piping',
  'pipeline',
  'civil',
  'civil-structural',
  'mechanical',
  'mechanical-rotating',
  'mechanical-static',
  'electrical',
  'hvac',
  'instrumentation',
  'telecom',
  'hse',
  'general',
  'general-discipline',
  'projects',
  'ai-review',
  'history',
  'templates',
  'score-trends',
  'user-activity',
  'doc-statistics',
]);

const QA_QC_UPLOAD_DESC =
  'Upload engineering documents and generate AI-powered structured QA/QC reports in the Petrolenz workspace.';

function qaQc(path, title, description = QA_QC_UPLOAD_DESC) {
  return ws(path, title, description, `QA QC, ${title}, engineering document review, Petrolenz`);
}

function formatSegment(segment) {
  return segment
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export const DASHBOARD_PAGES = {
  '/dashboard': ws(
    '/dashboard',
    'Product Hub',
    'Petrolenz AI product hub — launch QA/QC, TBE/TQ, Cross-Document Intelligence, Constructability, Revision Impact, ECI, PCI, and PRI workspaces.',
    'Petrolenz product hub, EPC workspace, engineering intelligence modules',
  ),

  '/dashboard/profile': PROFILE_SEO,
  '/dashboard/settings': ws(
    '/dashboard/settings',
    'Settings',
    'Manage appearance, notifications, session preferences, and workspace settings in Petrolenz AI.',
    'Petrolenz settings, workspace preferences, theme, notifications',
  ),
  '/dashboard/info': ws(
    '/dashboard/info',
    'EPC Intelligence Platform',
    'Learn about Petrolenz — the EPC intelligence platform with eight modules for engineering QA/QC, bid evaluation, cross-document coordination, constructability, revision impact, and AI copilots for engineering, controls, and risk.',
    'Petrolenz, EPC intelligence, QA QC, TBE TQ, constructability, project controls, project risk',
  ),
  '/dashboard/system-status': ws(
    '/dashboard/system-status',
    'System Status',
    'Monitor API server, PostgreSQL database, browser session, and client health for your Petrolenz AI workspace.',
    'Petrolenz system status, API health, workspace monitoring',
  ),
  '/dashboard/env-settings': ws(
    '/dashboard/env-settings',
    'Environment Configuration',
    'Review and configure environment variables, API endpoints, and deployment settings for the Petrolenz AI platform.',
    'Petrolenz environment settings, API configuration, deployment',
  ),
  '/dashboard/users': ws(
    '/dashboard/users',
    'User Management',
    'View workspace accounts, adjust roles and contact details, or remove access in the Petrolenz AI admin console.',
    'Petrolenz user management, workspace accounts, admin',
  ),
  '/dashboard/roles': ws(
    '/dashboard/roles',
    'Role Management',
    'Create and maintain roles for assigning users and permissions in the Petrolenz AI workspace.',
    'Petrolenz role management, access roles, admin',
  ),
  '/dashboard/permissions': ws(
    '/dashboard/permissions',
    'Access Control',
    'Grant and manage module permissions across QA/QC, TBE/TQ, and intelligence workspaces in Petrolenz AI.',
    'Petrolenz permissions, access control, RBAC, admin',
  ),
  '/dashboard/audit-reports': ws(
    '/dashboard/audit-reports',
    'Audit Reports',
    'Generate and review compliance audit reports for workspace activity in Petrolenz AI.',
    'Petrolenz audit reports, compliance, workspace activity',
  ),
  '/dashboard/system-logs': ws(
    '/dashboard/system-logs',
    'System Logs',
    'Technical logs for troubleshooting and support in the Petrolenz AI workspace.',
    'Petrolenz system logs, troubleshooting, support',
  ),
  '/dashboard/create-user': ws(
    '/dashboard/create-user',
    'Create User',
    'Provision a new user account with roles and workspace access in Petrolenz AI.',
    'Petrolenz create user, user provisioning, admin',
  ),
  '/dashboard/audit-log': ws(
    '/dashboard/audit-log',
    'Audit Log',
    'Review user activity, document checks, and workspace events in the Petrolenz AI audit log.',
    'Petrolenz audit log, user activity, workspace events',
  ),
  '/dashboard/forgot-password': ws(
    '/dashboard/forgot-password',
    'Reset Password',
    'Reset your Petrolenz AI workspace password.',
    'Petrolenz password reset, workspace access',
  ),

  // QA / QC — disciplines & tools
  '/dashboard/qa-qc/process': qaQc('/dashboard/qa-qc/process', 'Process Document QA/QC'),
  '/dashboard/qa-qc/piping': qaQc('/dashboard/qa-qc/piping', 'Piping Document QA/QC'),
  '/dashboard/qa-qc/pipeline': qaQc('/dashboard/qa-qc/pipeline', 'Pipeline Document QA/QC'),
  '/dashboard/qa-qc/civil': qaQc('/dashboard/qa-qc/civil', 'Civil & Structural Document QA/QC'),
  '/dashboard/qa-qc/civil-structural': qaQc(
    '/dashboard/qa-qc/civil-structural',
    'Civil & Structural Document QA/QC',
  ),
  '/dashboard/qa-qc/mechanical': qaQc(
    '/dashboard/qa-qc/mechanical',
    'Mechanical Checklists',
    'Browse mechanical engineering deliverable checklists and launch discipline-specific QA/QC reviews.',
  ),
  '/dashboard/qa-qc/mechanical-rotating': qaQc(
    '/dashboard/qa-qc/mechanical-rotating',
    'Mechanical — Rotating Document QA/QC',
  ),
  '/dashboard/qa-qc/mechanical-static': qaQc(
    '/dashboard/qa-qc/mechanical-static',
    'Mechanical — Static Document QA/QC',
  ),
  '/dashboard/qa-qc/electrical': qaQc('/dashboard/qa-qc/electrical', 'Electrical Document QA/QC'),
  '/dashboard/qa-qc/hvac': qaQc('/dashboard/qa-qc/hvac', 'HVAC Document QA/QC'),
  '/dashboard/qa-qc/instrumentation': qaQc(
    '/dashboard/qa-qc/instrumentation',
    'Instrumentation Document QA/QC',
  ),
  '/dashboard/qa-qc/telecom': qaQc('/dashboard/qa-qc/telecom', 'Telecom Document QA/QC'),
  '/dashboard/qa-qc/hse': qaQc('/dashboard/qa-qc/hse', 'HSE Document QA/QC'),
  '/dashboard/qa-qc/general': qaQc(
    '/dashboard/qa-qc/general',
    'General Engineering Deliverables',
    'Browse general engineering deliverable checklists and launch QA/QC reviews across disciplines.',
  ),
  '/dashboard/qa-qc/general-discipline': qaQc('/dashboard/qa-qc/general-discipline', 'General Document QA/QC'),
  '/dashboard/qa-qc/projects': ws(
    '/dashboard/qa-qc/projects',
    'Projects',
    'View and manage EPC projects linked to QA/QC and intelligence modules in Petrolenz AI.',
    'Petrolenz projects, EPC project hub, workspace',
  ),
  '/dashboard/qa-qc/ai-review': ws(
    '/dashboard/qa-qc/ai-review',
    'AI Review Inbox',
    'Review AI-flagged engineering documents, verification results, and pending QA/QC actions.',
    'Petrolenz AI review, document inbox, QA QC workflow',
  ),
  '/dashboard/qa-qc/history': ws(
    '/dashboard/qa-qc/history',
    'QC History',
    'Browse past QA/QC reports, scores, and document verification history in Petrolenz AI.',
    'Petrolenz QC history, engineering reports, document verification',
  ),
  '/dashboard/qa-qc/templates': ws(
    '/dashboard/qa-qc/templates',
    'Review Templates',
    'Manage AI review templates and checklist configurations for engineering deliverables.',
    'Petrolenz templates, QA QC checklists, review configuration',
  ),
  '/dashboard/qa-qc/score-trends': ws(
    '/dashboard/qa-qc/score-trends',
    'Score Trends',
    'Track QA/QC quality scores and trends across projects and engineering disciplines.',
    'Petrolenz score trends, quality metrics, QA QC analytics',
  ),
  '/dashboard/qa-qc/user-activity': ws(
    '/dashboard/qa-qc/user-activity',
    'User Activity',
    'Monitor workspace user activity, document reviews, and audit events in Petrolenz AI.',
    'Petrolenz user activity, audit, workspace monitoring',
  ),
  '/dashboard/qa-qc/doc-statistics': ws(
    '/dashboard/qa-qc/doc-statistics',
    'Document Statistics',
    'View document processing volumes, pass rates, and QA/QC statistics across your projects.',
    'Petrolenz document statistics, QA QC metrics, engineering analytics',
  ),

  // TBE / TQ
  '/dashboard/tbe-tq/dashboard': ws(
    '/dashboard/tbe-tq/dashboard',
    'TBE / TQ',
    'Technical Bid Evaluation and Technical Query workspace — evaluate vendor bids, manage TQs, and generate procurement intelligence.',
    'TBE, TQ, technical bid evaluation, procurement, Petrolenz',
  ),
  '/dashboard/tbe-tq/reports': ws(
    '/dashboard/tbe-tq/reports',
    'Stored TBE / TQ Reports',
    'Open saved technical bid evaluation packages, edit tables, and export sections to Excel.',
    'TBE reports, TQ reports, bid evaluation, Petrolenz',
  ),
  '/dashboard/tbe-tq/profile': PROFILE_SEO,

  // Cross-Document Intelligence
  '/dashboard/cross-doc/dashboard': ws(
    '/dashboard/cross-doc/dashboard',
    'Cross-Document Intelligence',
    'Analytics dashboard for cross-document coordination — consistency scores, discipline links, and coordination findings.',
    'CDI, cross document intelligence, engineering coordination, Petrolenz',
  ),
  '/dashboard/cross-doc/upload': ws(
    '/dashboard/cross-doc/upload',
    'Cross-Document Upload',
    'Upload interconnected project documents and run AI cross-document consistency and coordination analysis.',
    'CDI upload, cross document analysis, engineering documents, Petrolenz',
  ),
  '/dashboard/cross-doc/workflow': ws(
    '/dashboard/cross-doc/workflow',
    'Cross-Document Workflow',
    'Cross-document intelligence workflow — upload packages and run multidisciplinary consistency checks.',
    'CDI workflow, cross document intelligence, Petrolenz',
  ),
  '/dashboard/cross-doc/reports': ws(
    '/dashboard/cross-doc/reports',
    'Stored Coordination Reports',
    'Open saved cross-document intelligence reports, preview findings, and export coordination results.',
    'CDI reports, coordination reports, cross document, Petrolenz',
  ),
  '/dashboard/cross-doc/profile': PROFILE_SEO,

  // Constructability
  '/dashboard/constructability/dashboard': ws(
    '/dashboard/constructability/dashboard',
    'Constructability Review',
    'AI constructability review — assess buildability, site constraints, maintenance access, and construction readiness.',
    'constructability review, CRI, construction readiness, Petrolenz',
  ),
  '/dashboard/constructability/reports': ws(
    '/dashboard/constructability/reports',
    'Stored Constructability Reviews',
    'Browse saved constructability review packages and finding registers in Petrolenz AI.',
    'constructability reports, CRI, construction review, Petrolenz',
  ),
  '/dashboard/constructability/profile': PROFILE_SEO,

  // Revision Impact
  '/dashboard/revision-impact/dashboard': ws(
    '/dashboard/revision-impact/dashboard',
    'Revision Impact Analyzer',
    'Compare engineering document revisions, detect discipline impacts, and analyze change consequences with AI.',
    'revision impact, RII, change analysis, engineering revisions, Petrolenz',
  ),
  '/dashboard/revision-impact/reports': ws(
    '/dashboard/revision-impact/reports',
    'Stored Revision Impact Analyses',
    'Browse saved revision comparisons, delta reports, and discipline impact registers.',
    'revision impact reports, RII, change analysis, Petrolenz',
  ),
  '/dashboard/revision-impact/profile': PROFILE_SEO,

  // ECI
  '/dashboard/eci/dashboard': ws(
    '/dashboard/eci/dashboard',
    'ECI Module Dashboard',
    'Engineering Copilot Intelligence — multidisciplinary EPC copilot for process, mechanical, piping, civil, electrical, I&C, HSE, and procurement.',
    'ECI, engineering copilot, EPC assistant, Petrolenz',
  ),
  '/dashboard/eci/workspace': ws(
    '/dashboard/eci/workspace',
    'ECI Copilot Workspace',
    'Chat with the Engineering Copilot Intelligence assistant for technical review, decision support, and multidisciplinary EPC guidance.',
    'ECI workspace, engineering copilot, AI assistant, Petrolenz',
  ),
  '/dashboard/eci/reports': ws(
    '/dashboard/eci/reports',
    'Stored ECI Sessions',
    'Re-open saved Engineering Copilot Intelligence sessions and continue multidisciplinary EPC conversations.',
    'ECI sessions, engineering copilot history, Petrolenz',
  ),
  '/dashboard/eci/profile': PROFILE_SEO,

  // PCI
  '/dashboard/pci/dashboard': ws(
    '/dashboard/pci/dashboard',
    'PCI Module Dashboard',
    'Project Controls Intelligence — schedule, cost, progress variance, critical path, and recovery planning for EPC projects.',
    'PCI, project controls intelligence, schedule cost, Petrolenz',
  ),
  '/dashboard/pci/workspace': ws(
    '/dashboard/pci/workspace',
    'PCI Controls Workspace',
    'Run project controls analysis — status assessment, critical path intelligence, and recovery recommendations.',
    'PCI workspace, project controls, schedule analysis, Petrolenz',
  ),
  '/dashboard/pci/reports': ws(
    '/dashboard/pci/reports',
    'Stored PCI Analyses',
    'Re-open saved Project Controls Intelligence sessions for schedule, cost, and recovery work.',
    'PCI reports, project controls history, Petrolenz',
  ),
  '/dashboard/pci/profile': PROFILE_SEO,

  // PRI
  '/dashboard/pri/dashboard': ws(
    '/dashboard/pri/dashboard',
    'PRI Module Dashboard',
    'Project Risk Intelligence — early warning, risk ranking, scenario analysis, and predictive risk for EPC programs.',
    'PRI, project risk intelligence, risk prediction, Petrolenz',
  ),
  '/dashboard/pri/workspace': ws(
    '/dashboard/pri/workspace',
    'PRI Risk Workspace',
    'Analyze project risks — severity scoring, top-risk ranking, and AI-assisted risk classification across EPC domains.',
    'PRI workspace, project risk analysis, Petrolenz',
  ),
  '/dashboard/pri/reports': ws(
    '/dashboard/pri/reports',
    'Stored PRI Analyses',
    'Re-open saved Project Risk Intelligence sessions and continue risk assessment work.',
    'PRI reports, project risk history, Petrolenz',
  ),
  '/dashboard/pri/profile': PROFILE_SEO,
};

const DASHBOARD_PATTERNS = [
  {
    test: /^\/dashboard\/qa-qc\/([^/]+)\/([^/]+)$/,
    resolve(match, pathname) {
      const dept = match[1];
      if (QA_QC_STATIC_SEGMENTS.has(dept)) return null;
      const label = formatSegment(dept);
      return ws(
        pathname,
        `${label} Checklist Review`,
        `Review QA/QC checklist findings and deliverable compliance for ${label} engineering documents.`,
        `QA QC checklist, ${label}, engineering review, Petrolenz`,
      );
    },
  },
  {
    test: /^\/dashboard\/eci\/workspace\/([^/]+)$/,
    resolve(match, pathname) {
      return ws(
        pathname,
        'ECI Copilot Session',
        `Continue Engineering Copilot Intelligence session ${match[1]} — multidisciplinary EPC engineering assistance.`,
        'ECI session, engineering copilot, Petrolenz',
      );
    },
  },
  {
    test: /^\/dashboard\/pci\/workspace\/([^/]+)$/,
    resolve(match, pathname) {
      return ws(
        pathname,
        'PCI Controls Session',
        `Continue Project Controls Intelligence session ${match[1]} — schedule, cost, and recovery analysis.`,
        'PCI session, project controls, Petrolenz',
      );
    },
  },
  {
    test: /^\/dashboard\/pri\/workspace\/([^/]+)$/,
    resolve(match, pathname) {
      return ws(
        pathname,
        'PRI Risk Session',
        `Continue Project Risk Intelligence session ${match[1]} — risk scoring and early warning analysis.`,
        'PRI session, project risk, Petrolenz',
      );
    },
  },
];

const DASHBOARD_FALLBACK = ws(
  '/dashboard',
  'Workspace',
  'Petrolenz AI authenticated EPC engineering workspace for QA/QC, procurement, and project intelligence.',
  'Petrolenz workspace, EPC engineering, project intelligence',
);

export function resolveDashboardSeo(pathname) {
  if (!pathname.startsWith('/dashboard')) return null;

  if (DASHBOARD_PAGES[pathname]) {
    return DASHBOARD_PAGES[pathname];
  }

  for (const pattern of DASHBOARD_PATTERNS) {
    const match = pathname.match(pattern.test);
    if (match) {
      const resolved = pattern.resolve(match, pathname);
      if (resolved) return resolved;
    }
  }

  return { ...DASHBOARD_FALLBACK, path: pathname };
}
