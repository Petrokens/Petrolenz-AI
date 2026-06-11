/** Product hub and workspace entry (sidebar + top bar on all routes). */
export const DASHBOARD_HUB = '/dashboard';

/** QA/QC engineering workspace — all discipline routes live here. */
export const QA_QC_BASE = `${DASHBOARD_HUB}/qa-qc`;

/** TBE & TQ product workspace (Technical Bid Evaluation & Technical Query). */
export const TBE_TQ_BASE = `${DASHBOARD_HUB}/tbe-tq`;

/** Cross-Document Intelligence workspace. */
export const CROSS_DOC_BASE = `${DASHBOARD_HUB}/cross-doc`;

/** Primary QA/QC entry: process document checker. */
export const QA_QC_PROCESS = `${QA_QC_BASE}/process`;

/** Primary TBE & TQ entry: …/tbe-tq/dashboard. */
export const TBE_TQ_DASHBOARD = `${TBE_TQ_BASE}/dashboard`;

/** Primary Cross-Document Intelligence analytics dashboard. */
export const CROSS_DOC_DASHBOARD = `${CROSS_DOC_BASE}/dashboard`;

/** Cross-Document Intelligence upload workspace. */
export const CROSS_DOC_UPLOAD = `${CROSS_DOC_BASE}/upload`;

/** Saved TBE / TQ reports list. */
export const TBE_TQ_REPORTS = `${TBE_TQ_BASE}/reports`;

/** Saved Cross-Document Intelligence reports. */
export const CROSS_DOC_REPORTS = `${CROSS_DOC_BASE}/reports`;

/** Cross-Document Intelligence workflow workspace. */
export const CROSS_DOC_WORKFLOW = `${CROSS_DOC_BASE}/workflow`;

/** AI Constructability Review workspace. */
export const CONSTRUCTABILITY_BASE = `${DASHBOARD_HUB}/constructability`;

/** Primary constructability entry: upload & review workspace. */
export const CONSTRUCTABILITY_DASHBOARD = `${CONSTRUCTABILITY_BASE}/dashboard`;

/** Saved constructability review reports. */
export const CONSTRUCTABILITY_REPORTS = `${CONSTRUCTABILITY_BASE}/reports`;

/** AI Revision Impact Analyzer workspace. */
export const REVISION_IMPACT_BASE = `${DASHBOARD_HUB}/revision-impact`;

/** Primary revision impact entry: compare & analyze workspace. */
export const REVISION_IMPACT_DASHBOARD = `${REVISION_IMPACT_BASE}/dashboard`;

/** Saved revision impact analysis reports. */
export const REVISION_IMPACT_REPORTS = `${REVISION_IMPACT_BASE}/reports`;

/** Engineering Copilot Intelligence (ECI) workspace. */
export const ECI_BASE = `${DASHBOARD_HUB}/eci`;

/** Primary ECI entry: module overview dashboard. */
export const ECI_DASHBOARD = `${ECI_BASE}/dashboard`;

/** ECI copilot chat workspace. */
export const ECI_WORKSPACE = `${ECI_BASE}/workspace`;

/** ECI workspace URL for a stored session. */
export function eciWorkspacePath(sessionId) {
  return sessionId ? `${ECI_WORKSPACE}/${sessionId}` : ECI_WORKSPACE;
}

/** Saved ECI sessions and deliverables. */
export const ECI_REPORTS = `${ECI_BASE}/reports`;

/** Project Controls Intelligence (PCI) workspace. */
export const PCI_BASE = `${DASHBOARD_HUB}/pci`;

/** Primary PCI entry: module overview dashboard. */
export const PCI_DASHBOARD = `${PCI_BASE}/dashboard`;

/** PCI project controls analysis workspace. */
export const PCI_WORKSPACE = `${PCI_BASE}/workspace`;

/** PCI workspace URL for a stored session. */
export function pciWorkspacePath(sessionId) {
  return sessionId ? `${PCI_WORKSPACE}/${sessionId}` : PCI_WORKSPACE;
}

/** Saved PCI analyses and reports. */
export const PCI_REPORTS = `${PCI_BASE}/reports`;

/** Project Risk Intelligence (PRI) workspace. */
export const PRI_BASE = `${DASHBOARD_HUB}/pri`;

/** Primary PRI entry: module overview dashboard. */
export const PRI_DASHBOARD = `${PRI_BASE}/dashboard`;

/** PRI risk analysis workspace. */
export const PRI_WORKSPACE = `${PRI_BASE}/workspace`;

/** PRI workspace URL for a stored session. */
export function priWorkspacePath(sessionId) {
  return sessionId ? `${PRI_WORKSPACE}/${sessionId}` : PRI_WORKSPACE;
}

/** Saved PRI risk reports. */
export const PRI_REPORTS = `${PRI_BASE}/reports`;

export function isDashboardHub(pathname) {
  return pathname === DASHBOARD_HUB || pathname === `${DASHBOARD_HUB}/`;
}

/** Main shell: hub + top-level account and admin pages (same sidebar as hub). */
export function isMainDashboardShell(pathname) {
  if (isDashboardHub(pathname)) return true;
  return /^\/dashboard\/(profile|settings|info|forgot-password|system-status|env-settings|users|roles|permissions|audit-reports|system-logs|create-user|audit-log)(\/|$)/.test(
    pathname
  );
}

export const MAIN_PROFILE = `${DASHBOARD_HUB}/profile`;
export const MAIN_SETTINGS = `${DASHBOARD_HUB}/settings`;
export const MAIN_INFO = `${DASHBOARD_HUB}/info`;
export const MAIN_SYSTEM_STATUS = `${DASHBOARD_HUB}/system-status`;
export const MAIN_ENV_SETTINGS = `${DASHBOARD_HUB}/env-settings`;
export const MAIN_USERS = `${DASHBOARD_HUB}/users`;
export const MAIN_ROLES = `${DASHBOARD_HUB}/roles`;
export const MAIN_PERMISSIONS = `${DASHBOARD_HUB}/permissions`;
export const MAIN_AUDIT_REPORTS = `${DASHBOARD_HUB}/audit-reports`;
export const MAIN_SYSTEM_LOGS = `${DASHBOARD_HUB}/system-logs`;
export const MAIN_CREATE_USER = `${DASHBOARD_HUB}/create-user`;
export const MAIN_AUDIT_LOG = `${DASHBOARD_HUB}/audit-log`;

/** Human-readable title for main-shell pages (profile, admin, etc.). */
export function getMainShellPageTitle(pathname) {
  const routes = [
    [MAIN_PROFILE, 'Profile'],
    [MAIN_SETTINGS, 'Settings'],
    [MAIN_INFO, 'About'],
    [MAIN_SYSTEM_STATUS, 'System status'],
    [MAIN_ENV_SETTINGS, 'Environment config'],
    [MAIN_USERS, 'User management'],
    [MAIN_ROLES, 'Role management'],
    [MAIN_PERMISSIONS, 'Access control'],
    [MAIN_AUDIT_REPORTS, 'Audit reports'],
    [MAIN_SYSTEM_LOGS, 'System logs'],
    [MAIN_CREATE_USER, 'Create user'],
    [MAIN_AUDIT_LOG, 'Audit log'],
    [`${DASHBOARD_HUB}/forgot-password`, 'Forgot password'],
  ];
  for (const [path, title] of routes) {
    if (pathname === path || pathname.startsWith(`${path}/`)) return title;
  }
  return null;
}

export function isTbeTqWorkspace(pathname) {
  return (
    pathname.startsWith(`${TBE_TQ_BASE}/`) ||
    pathname === TBE_TQ_BASE ||
    pathname.startsWith(`${DASHBOARD_HUB}/tgi-tbr/`) ||
    pathname === `${DASHBOARD_HUB}/tgi-tbr`
  );
}

export function isCrossDocWorkspace(pathname) {
  return pathname.startsWith(`${CROSS_DOC_BASE}/`) || pathname === CROSS_DOC_BASE;
}

export function isConstructabilityWorkspace(pathname) {
  return pathname.startsWith(`${CONSTRUCTABILITY_BASE}/`) || pathname === CONSTRUCTABILITY_BASE;
}

export function isRevisionImpactWorkspace(pathname) {
  return pathname.startsWith(`${REVISION_IMPACT_BASE}/`) || pathname === REVISION_IMPACT_BASE;
}

export function isEciWorkspace(pathname) {
  return pathname.startsWith(`${ECI_BASE}/`) || pathname === ECI_BASE;
}

/** ECI copilot chat workspace (full-screen shell). */
export function isEciCopilotWorkspace(pathname) {
  return (
    pathname === ECI_WORKSPACE ||
    pathname === `${ECI_WORKSPACE}/` ||
    pathname.startsWith(`${ECI_WORKSPACE}/`)
  );
}

export function isPciWorkspace(pathname) {
  return pathname.startsWith(`${PCI_BASE}/`) || pathname === PCI_BASE;
}

/** PCI controls workspace (full-screen shell). */
export function isPciCopilotWorkspace(pathname) {
  return (
    pathname === PCI_WORKSPACE ||
    pathname === `${PCI_WORKSPACE}/` ||
    pathname.startsWith(`${PCI_WORKSPACE}/`)
  );
}

export function isPriWorkspace(pathname) {
  return pathname.startsWith(`${PRI_BASE}/`) || pathname === PRI_BASE;
}

/** PRI risk workspace (full-screen shell). */
export function isPriCopilotWorkspace(pathname) {
  return (
    pathname === PRI_WORKSPACE ||
    pathname === `${PRI_WORKSPACE}/` ||
    pathname.startsWith(`${PRI_WORKSPACE}/`)
  );
}

export function isQaQcWorkspace(pathname) {
  return pathname.startsWith(`${QA_QC_BASE}/`) || pathname === QA_QC_BASE;
}

/** Account menu: product workspaces use their prefix; main shell uses flat /dashboard/…; QA/QC uses qa-qc prefix. */
export function accountBasePath(pathname) {
  if (isPriWorkspace(pathname)) return PRI_BASE;
  if (isPciWorkspace(pathname)) return PCI_BASE;
  if (isEciWorkspace(pathname)) return ECI_BASE;
  if (isRevisionImpactWorkspace(pathname)) return REVISION_IMPACT_BASE;
  if (isConstructabilityWorkspace(pathname)) return CONSTRUCTABILITY_BASE;
  if (isCrossDocWorkspace(pathname)) return CROSS_DOC_BASE;
  if (isTbeTqWorkspace(pathname)) return TBE_TQ_BASE;
  if (isMainDashboardShell(pathname)) return DASHBOARD_HUB;
  return QA_QC_BASE;
}
