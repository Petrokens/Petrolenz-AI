import { useLocation } from 'react-router-dom';
import {
  isConstructabilityWorkspace,
  isRevisionImpactWorkspace,
  isCrossDocWorkspace,
  isMainDashboardShell,
  isTbeTqWorkspace,
} from '@/lib/dashboardPaths';

export default function DashboardFooter() {
  const year = new Date().getFullYear();
  const { pathname } = useLocation();
  const lightHub = isMainDashboardShell(pathname);
  const productShell =
    isTbeTqWorkspace(pathname) ||
    isCrossDocWorkspace(pathname) ||
    isConstructabilityWorkspace(pathname) ||
    isRevisionImpactWorkspace(pathname);

  if (productShell) {
    return (
      <footer className="shrink-0 border-t border-neutral-200/90 bg-white px-4 py-2.5 text-center text-[11px] text-neutral-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-500">
        <span className="font-medium text-neutral-700 dark:text-zinc-400">Petrolenz</span>
        {' · '}
        <span className="tabular-nums">© {year}</span>
      </footer>
    );
  }

  const shellClass = lightHub
    ? 'shrink-0 border-t border-[#d9dde2] bg-white px-6 py-3 text-center text-[11px] text-[#5a6b7d] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-500'
    : 'shrink-0 border-t border-[#DCEBFF] bg-gradient-to-r from-[#f4f8ff] via-[#eef4ff] to-[#f7faff] px-6 py-3 text-center text-[11px] text-[#5d6f9d] dark:border-[#2a2b4f] dark:from-[#1c1e33] dark:via-[#1b1d31] dark:to-[#1a1a2e] dark:text-[#8b9cc9]';

  const brandClass = lightHub
    ? 'font-semibold text-[#0c2340] dark:text-zinc-200'
    : 'font-medium text-[#4f6fa3] dark:text-blue-200/90';

  return (
    <footer className={shellClass}>
      <span className={brandClass}>Petrolenz</span>
      {' · '}
      AI-powered QA/QC for engineering
      {' · '}
      <span className="tabular-nums">© {year}</span>
    </footer>
  );
}
