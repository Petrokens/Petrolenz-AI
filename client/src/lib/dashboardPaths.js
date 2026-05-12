/** Product hub and workspace entry (sidebar + top bar on all routes). */
export const DASHBOARD_HUB = '/dashboard';

/** QA/QC engineering workspace — all discipline routes live here. */
export const QA_QC_BASE = `${DASHBOARD_HUB}/qa-qc`;

/** TGI/TBR product workspace. */
export const TGI_TBR_BASE = `${DASHBOARD_HUB}/tgi-tbr`;

/** Primary QA/QC entry: process document checker. */
export const QA_QC_PROCESS = `${QA_QC_BASE}/process`;

/** Primary TGI/TBR entry (user-requested shape: …/tgi-tbr/dashboard). */
export const TGI_TBR_DASHBOARD = `${TGI_TBR_BASE}/dashboard`;

export function isDashboardHub(pathname) {
  return pathname === DASHBOARD_HUB || pathname === `${DASHBOARD_HUB}/`;
}

/** Main shell: hub + top-level account pages (same sidebar as hub). */
export function isMainDashboardShell(pathname) {
  if (isDashboardHub(pathname)) return true;
  return /^\/dashboard\/(profile|settings|info|forgot-password)(\/|$)/.test(pathname);
}

export const MAIN_PROFILE = `${DASHBOARD_HUB}/profile`;
export const MAIN_SETTINGS = `${DASHBOARD_HUB}/settings`;
export const MAIN_INFO = `${DASHBOARD_HUB}/info`;

export function isTgiTbrWorkspace(pathname) {
  return pathname.startsWith(`${TGI_TBR_BASE}/`) || pathname === TGI_TBR_BASE;
}

export function isQaQcWorkspace(pathname) {
  return pathname.startsWith(`${QA_QC_BASE}/`) || pathname === QA_QC_BASE;
}

/** Account menu: TGI/TBR workspace uses its prefix; main shell uses flat /dashboard/…; QA/QC uses qa-qc prefix. */
export function accountBasePath(pathname) {
  if (isTgiTbrWorkspace(pathname)) return TGI_TBR_BASE;
  if (isMainDashboardShell(pathname)) return DASHBOARD_HUB;
  return QA_QC_BASE;
}
