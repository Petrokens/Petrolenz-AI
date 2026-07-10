import { useLocation } from 'react-router-dom';
import {
  isConstructabilityWorkspace,
  isRevisionImpactWorkspace,
  isCrossDocWorkspace,
  isEciWorkspace,
  isMainDashboardShell,
  isPciWorkspace,
  isPriWorkspace,
  isTbeTqWorkspace,
} from '@/lib/dashboardPaths';

const FOOTER_TAGLINE = 'AI-powered EPC project intelligence';

export default function DashboardFooter() {
  const year = new Date().getFullYear();
  const { pathname } = useLocation();
  const lightHub = isMainDashboardShell(pathname);
  const productShell =
    isTbeTqWorkspace(pathname) ||
    isCrossDocWorkspace(pathname) ||
    isConstructabilityWorkspace(pathname) ||
    isRevisionImpactWorkspace(pathname) ||
    isEciWorkspace(pathname) ||
    isPciWorkspace(pathname) ||
    isPriWorkspace(pathname);

  if (productShell) {
    return (
      <footer className="shrink-0 border-t border-neutral-200/90 bg-white px-4 py-2.5 text-center text-[11px] text-neutral-500 dark:border-dash-border dark:bg-dash-surface dark:text-dash-muted">
        <span className="font-medium text-neutral-700 dark:text-dash-text">Petrolenz</span>
        {' · '}
        {FOOTER_TAGLINE}
        {' · '}
        <span className="tabular-nums">© {year}</span>
      </footer>
    );
  }

  const shellClass = lightHub
    ? 'shrink-0 border-t border-[#d9dde2] bg-white px-6 py-3 text-center text-[11px] text-[#5a6b7d] dark:border-dash-border dark:bg-dash-surface dark:text-dash-muted'
    : 'shrink-0 border-t border-[#DCEBFF] bg-gradient-to-r from-[#f4f8ff] via-[#eef4ff] to-[#f7faff] px-6 py-3 text-center text-[11px] text-[#5d6f9d] dark:border-dash-border dark:from-dash-surface dark:via-dash-surface dark:to-dash-bg dark:text-dash-muted';

  const brandClass = lightHub
    ? 'font-semibold text-[#0c2340] dark:text-dash-text'
    : 'font-medium text-[#4f6fa3] dark:text-dash-text';

  return (
    <footer className={shellClass}>
      <span className={brandClass}>Petrolenz</span>
      {' · '}
      {FOOTER_TAGLINE}
      {' · '}
      <span className="tabular-nums">© {year}</span>
    </footer>
  );
}
