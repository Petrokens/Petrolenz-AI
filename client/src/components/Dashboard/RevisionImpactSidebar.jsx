import { useCallback, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { FileStack, Home, LayoutDashboard, Moon, Sun } from 'lucide-react';
import {
  REVISION_IMPACT_DASHBOARD,
  REVISION_IMPACT_REPORTS,
  DASHBOARD_HUB,
} from '@/lib/dashboardPaths';
import { BRAND_EYEBROW } from '@/lib/brandCopy';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';
import brandMark from '@/assets/petrolenz-favicon.png';

const navClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
    isActive
      ? 'bg-indigo-700 text-white shadow-sm dark:bg-indigo-600'
      : 'text-[#4a5563] hover:bg-indigo-50 hover:text-indigo-900 dark:text-zinc-400 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-100'
  }`;

export default function RevisionImpactSidebar() {
  const [darkMode, setDarkMode] = useState(() => resolveIsDark());

  const syncDarkLabel = useCallback(() => {
    setDarkMode(resolveIsDark());
  }, []);

  useEffect(() => {
    syncDarkLabel();
    const onTheme = () => syncDarkLabel();
    window.addEventListener('petrolenz-theme-change', onTheme);
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystem = () => {
      if (getThemeMode() === 'system') syncDarkLabel();
    };
    mq.addEventListener('change', onSystem);
    return () => {
      window.removeEventListener('petrolenz-theme-change', onTheme);
      mq.removeEventListener('change', onSystem);
    };
  }, [syncDarkLabel]);

  const toggleTheme = () => {
    const next = darkMode ? 'light' : 'dark';
    setThemeMode(next);
    setDarkMode(resolveIsDark(next));
  };

  return (
    <aside
      id="app-sidebar"
      className="flex h-screen w-[15.5rem] shrink-0 flex-col border-r border-indigo-100 bg-white dark:border-indigo-900/40 dark:bg-zinc-950"
    >
      <div className="border-b border-indigo-100 px-4 py-4 dark:border-indigo-900/40">
        <div className="flex items-center gap-3">
          <img
            src={brandMark}
            alt="Petrolenz"
            className="h-9 w-9 shrink-0 rounded-xl border border-indigo-100 bg-white object-contain dark:border-zinc-700 dark:bg-zinc-900"
            width={36}
            height={36}
          />
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-700/70 dark:text-indigo-400/80">
              {BRAND_EYEBROW}
            </p>
            <p className="truncate text-[13px] font-semibold text-[#0c2340] dark:text-zinc-50">
              Revision Impact
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-4" aria-label="Revision impact analyzer">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-indigo-800/45 dark:text-indigo-500/60">
          Menu
        </p>
        <NavLink to={REVISION_IMPACT_DASHBOARD} end className={navClass}>
          <LayoutDashboard className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Workspace
        </NavLink>
        <NavLink to={REVISION_IMPACT_REPORTS} className={navClass}>
          <FileStack className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Stored analyses
        </NavLink>
        <NavLink to={DASHBOARD_HUB} end className={navClass}>
          <Home className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Back to main page
        </NavLink>
      </nav>

      <div className="mt-auto border-t border-indigo-100 p-4 dark:border-indigo-900/40">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-[#f8fafc] px-3 py-2 text-xs font-medium text-indigo-900 transition hover:bg-indigo-50 dark:border-indigo-800 dark:bg-zinc-900/50 dark:text-indigo-100 dark:hover:bg-indigo-950/40"
        >
          {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          {darkMode ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
    </aside>
  );
}
