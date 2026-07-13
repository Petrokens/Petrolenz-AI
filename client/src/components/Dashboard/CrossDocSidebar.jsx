import { useCallback, useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FileStack,
  Home,
  LayoutDashboard,
  Moon,
  Sun,
  Upload,
} from 'lucide-react';
import {
  CROSS_DOC_DASHBOARD,
  CROSS_DOC_REPORTS,
  CROSS_DOC_UPLOAD,
  DASHBOARD_HUB,
} from '@/lib/dashboardPaths';
import { BRAND_EYEBROW } from '@/lib/brandCopy';
import { getThemeMode, resolveIsDark, setThemeMode } from '@/lib/theme';
import brandMark from '@/assets/Petrokens-favicon.png';

const navClass = ({ isActive }) =>
  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-colors ${
    isActive
      ? 'bg-[#1a47b8] text-white shadow-sm'
      : 'text-[#4a5563] hover:bg-[#eef2f7] hover:text-[#0c2340] dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100'
  }`;

const navItems = [
  { to: CROSS_DOC_DASHBOARD, end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: CROSS_DOC_UPLOAD, end: true, label: 'Upload & scan', icon: Upload },
  { to: CROSS_DOC_REPORTS, end: false, label: 'Reports', icon: FileStack },
];

export default function CrossDocSidebar() {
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
      className="flex h-screen w-[15.5rem] shrink-0 flex-col border-r border-[#e5eaf2] bg-white dark:border-zinc-800 dark:bg-zinc-950"
    >
      <div className="border-b border-[#e5eaf2] px-4 py-4 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <img
            src={brandMark}
            alt="Petrolenz"
            className="h-9 w-9 shrink-0 rounded-xl border border-[#e5eaf2] bg-white object-contain dark:border-zinc-700 dark:bg-zinc-900"
            width={36}
            height={36}
          />
          <div className="min-w-0 leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7a8794] dark:text-zinc-500">
              {BRAND_EYEBROW}
            </p>
            <p className="truncate text-[13px] font-semibold text-[#0c2340] dark:text-zinc-50">Cross-Doc</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4" aria-label="Cross-Document Intelligence">
        {navItems.map(({ to, end, label, icon: Icon }) => (
          <NavLink key={label} to={to} end={end} className={navClass}>
            <Icon className="h-[18px] w-[18px] shrink-0 opacity-90" />
            <span className="flex-1 truncate">{label}</span>
          </NavLink>
        ))}
        <NavLink to={DASHBOARD_HUB} end className={navClass}>
          <Home className="h-[18px] w-[18px] shrink-0 opacity-90" />
          Back to main page
        </NavLink>
      </nav>

      <div className="mt-auto border-t border-[#e5eaf2] p-4 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#e5eaf2] bg-[#f8fafc] px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#0c2340] dark:text-zinc-200">Workspace member</p>
            <p className="truncate text-[10px] text-[#7a8794] dark:text-zinc-500">Workspace</p>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#dbe4f0] bg-white text-[#4a5563] transition hover:bg-[#eef2f7] dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </aside>
  );
}
