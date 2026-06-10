import { useCallback, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { FileStack, Gauge, Home, Info, LayoutDashboard, MessageSquare, Moon, Settings, Sun, User } from 'lucide-react';
import {
  DASHBOARD_HUB,
  MAIN_INFO,
  MAIN_SETTINGS,
  PCI_BASE,
  PCI_DASHBOARD,
  PCI_REPORTS,
  PCI_WORKSPACE,
} from '@/lib/dashboardPaths';
import { BRAND_EYEBROW } from '@/lib/brandCopy';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';

const navClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
    isActive
      ? 'bg-gradient-to-r from-emerald-700 to-teal-600 text-white shadow-sm dark:from-emerald-600 dark:to-teal-500'
      : 'text-neutral-600 hover:bg-emerald-50/80 hover:text-emerald-900 dark:text-zinc-400 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-100'
  }`;

export default function PciSidebar() {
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
      className="flex h-screen w-[15.5rem] shrink-0 flex-col border-r border-emerald-200/60 bg-gradient-to-b from-white via-emerald-50/20 to-teal-50/15 dark:border-emerald-900/50 dark:from-zinc-950 dark:via-zinc-950 dark:to-teal-950/20"
    >
      <div className="border-b border-emerald-100/80 px-4 py-5 dark:border-emerald-900/40">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-sm">
            <Gauge className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-emerald-700/80 dark:text-emerald-400/90">
              {BRAND_EYEBROW}
            </p>
            <p className="truncate text-[14px] font-semibold tracking-tight text-neutral-900 dark:text-zinc-50">
              PCI Controls
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-4" aria-label="Project controls">
        <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-emerald-800/50 dark:text-emerald-500/70">
          Menu
        </p>
        <NavLink to={PCI_DASHBOARD} end className={navClass}>
          <LayoutDashboard className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Dashboard
        </NavLink>
        <NavLink to={PCI_WORKSPACE} className={navClass}>
          <MessageSquare className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Controls workspace
        </NavLink>
        <NavLink to={PCI_REPORTS} className={navClass}>
          <FileStack className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Stored analyses
        </NavLink>
        <NavLink to={DASHBOARD_HUB} end className={navClass}>
          <Home className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Back to main page
        </NavLink>
        <NavLink to={`${PCI_BASE}/profile`} className={navClass}>
          <User className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Profile
        </NavLink>
        <NavLink to={MAIN_SETTINGS} className={navClass}>
          <Settings className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Settings
        </NavLink>
        <NavLink to={MAIN_INFO} className={navClass}>
          <Info className="h-[18px] w-[18px] shrink-0 opacity-90" />
          About
        </NavLink>
      </nav>

      <div className="border-t border-emerald-100/80 p-3 dark:border-emerald-900/40">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-200/80 bg-white/80 px-3 py-2 text-xs font-medium text-emerald-900 transition hover:bg-emerald-50 dark:border-emerald-800 dark:bg-zinc-900/80 dark:text-emerald-100 dark:hover:bg-emerald-950/50"
        >
          {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          {darkMode ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
    </aside>
  );
}
