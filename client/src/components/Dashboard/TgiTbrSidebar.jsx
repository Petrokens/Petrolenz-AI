import { useCallback, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { FileStack, Home, Info, LayoutDashboard, Moon, Settings, Sun, User } from 'lucide-react';
import { DASHBOARD_HUB, TBE_TQ_BASE, TBE_TQ_DASHBOARD, TBE_TQ_REPORTS, MAIN_SETTINGS, MAIN_INFO } from '@/lib/dashboardPaths';
import { BRAND_EYEBROW } from '@/lib/brandCopy';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';

const navClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
    isActive
      ? 'bg-neutral-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900'
      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100'
  }`;

export default function TgiTbrSidebar() {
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
    <aside id="app-sidebar" className="flex h-screen w-[15.5rem] shrink-0 flex-col border-r border-neutral-200/90 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="border-b border-neutral-200/80 px-4 py-5 dark:border-zinc-800">
        <div className="min-w-0 leading-tight">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-500 dark:text-zinc-500">
            {BRAND_EYEBROW}
          </p>
          <p className="truncate text-[15px] font-semibold tracking-tight text-neutral-900 dark:text-zinc-50">
            TBE &amp; TQ
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-4" aria-label="TBE and TQ">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-400 dark:text-zinc-500">
          Menu
        </p>
        <NavLink to={TBE_TQ_DASHBOARD} end className={navClass}>
          <LayoutDashboard className="h-[18px] w-[18px] shrink-0 opacity-80" />
          Workspace
        </NavLink>
        <NavLink to={TBE_TQ_REPORTS} className={navClass}>
          <FileStack className="h-[18px] w-[18px] shrink-0 opacity-80" />
          Stored reports
        </NavLink>
        <NavLink to={DASHBOARD_HUB} end className={navClass}>
          <Home className="h-[18px] w-[18px] shrink-0 opacity-80" />
          Back to main page
        </NavLink>
        <NavLink to={`${TBE_TQ_BASE}/profile`} className={navClass}>
          <User className="h-[18px] w-[18px] shrink-0 opacity-80" />
          Profile
        </NavLink>
        <NavLink to={MAIN_SETTINGS} className={navClass}>
          <Settings className="h-[18px] w-[18px] shrink-0 opacity-80" />
          Settings
        </NavLink>
        <NavLink to={MAIN_INFO} className={navClass}>
          <Info className="h-[18px] w-[18px] shrink-0 opacity-80" />
          Info
        </NavLink>
      </nav>

      <div className="mt-auto space-y-3 border-t border-neutral-200/80 p-4 dark:border-zinc-800">
        <div className="rounded-xl bg-gradient-to-br from-emerald-500/15 via-lime-500/10 to-amber-500/15 px-3 py-3 dark:from-emerald-500/10 dark:via-lime-500/5 dark:to-amber-500/10">
          <p className="text-xs font-semibold text-neutral-900 dark:text-zinc-100">Bid desk</p>
          <p className="mt-1 text-[11px] leading-snug text-neutral-600 dark:text-zinc-400">
            Unified TBE comparison, TQ/CQ, deviations, and ranking in one run.
          </p>
        </div>
        <div className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200/80 bg-neutral-50/80 px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-neutral-800 dark:text-zinc-200">Signed in</p>
            <p className="truncate text-[10px] text-neutral-500 dark:text-zinc-500">Workspace member</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </aside>
  );
}
