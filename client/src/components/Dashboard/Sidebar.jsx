import { Fragment, useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { DASHBOARD_HUB, QA_QC_BASE, isQaQcWorkspace, MAIN_AUDIT_LOG } from '@/lib/dashboardPaths';
import { BRAND_EYEBROW, BRAND_TAGLINE } from '@/lib/brandCopy';
import { getSidebarData } from '@/services/sidebarService';
import brandMark from '@/assets/Petrokens-favicon.png';

import {
  Layers, Clock, User, Settings, KeyRound, PlusCircle,
  ClipboardList, BarChart, MessageSquare, UploadCloud,
  AlertCircle, History, FileText, TrendingUp, Clipboard,
  PieChart, Server, Sliders, Flame, Wrench, Route, Building,
  Cog, Cpu, Zap, Thermometer, Activity, RadioTower, Shield, Info, Home
} from 'lucide-react';

// Icon mapping
const iconMap = {
  flame: <Flame className="w-4 h-4 mr-2" />,
  wrench: <Wrench className="w-4 h-4 mr-2" />,
  route: <Route className="w-4 h-4 mr-2" />,
  building: <Building className="w-4 h-4 mr-2" />,
  cog: <Cog className="w-4 h-4 mr-2" />,
  cpu: <Cpu className="w-4 h-4 mr-2" />,
  zap: <Zap className="w-4 h-4 mr-2" />,
  thermometer: <Thermometer className="w-4 h-4 mr-2" />,
  activity: <Activity className="w-4 h-4 mr-2" />,
  radiotower: <RadioTower className="w-4 h-4 mr-2" />,
  shield: <Shield className="w-4 h-4 mr-2" />,
  layers: <Layers className="w-4 h-4 mr-2" />,
  clock: <Clock className="w-4 h-4 mr-2" />,
  user: <User className="w-4 h-4 mr-2" />,
  settings: <Settings className="w-4 h-4 mr-2" />,
  keyround: <KeyRound className="w-4 h-4 mr-2" />,
  pluscircle: <PlusCircle className="w-4 h-4 mr-2" />,
  brain: <Cpu className="w-4 h-4 mr-2" />,
  clipboardlist: <ClipboardList className="w-4 h-4 mr-2" />,
  barchart: <BarChart className="w-4 h-4 mr-2" />,
  messagesquare: <MessageSquare className="w-4 h-4 mr-2" />,
  uploadcloud: <UploadCloud className="w-4 h-4 mr-2" />,
  alertcircle: <AlertCircle className="w-4 h-4 mr-2 text-red-500" />,
  history: <History className="w-4 h-4 mr-2" />,
  filetext: <FileText className="w-4 h-4 mr-2" />,
  trendingup: <TrendingUp className="w-4 h-4 mr-2" />,
  clipboard: <Clipboard className="w-4 h-4 mr-2" />,
  piechart: <PieChart className="w-4 h-4 mr-2" />,
  server: <Server className="w-4 h-4 mr-2" />,
  sliders: <Sliders className="w-4 h-4 mr-2" />,
  info: <Info className="w-4 h-4 mr-2" />,
};

// Returns a React element based on icon key
const getIconComponent = (iconKey) =>
  iconMap[iconKey?.toLowerCase()] || <Layers className="w-4 h-4 mr-2" />;

const backNavClass = ({ isActive }) =>
  `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
    isActive
      ? 'bg-[#DCEBFF] text-[#0B4D99] dark:bg-dash-accent dark:text-white'
      : 'hover:bg-[#F2F6FF] dark:hover:bg-dash-surface-elevated'
  }`;

const HUB_ONLY_PATHS = new Set([
  '/dashboard',
  '/dashboard/profile',
  '/dashboard/settings',
  `${QA_QC_BASE}/profile`,
  `${QA_QC_BASE}/settings`,
]);

function isTbeTqSidebarItem(item) {
  const path = String(item.path || '').toLowerCase();
  const label = String(item.label || '').toLowerCase();
  if (path.includes('/tbe-tq') || path.includes('/tgi-tbr') || path.includes('/product-tgi-tbr')) {
    return true;
  }
  return /\btbe\b/.test(label) || /\btq\b/.test(label) || /tgi\s*\/\s*tbr/.test(label);
}

function stripHubNavFromWorkspaceItems(items) {
  return (items ?? []).filter((item) => {
    const path = (item.path || '').replace(/\/$/, '');
    if (HUB_ONLY_PATHS.has(path)) return false;
    if (isTbeTqSidebarItem(item)) return false;
    const L = (item.label || '').toLowerCase();
    if (['products', 'profile', 'settings', 'info'].includes(L)) return false;
    if (/\/info$/.test(path)) return false;
    return true;
  });
}

export default function Sidebar() {
  const location = useLocation();
  const [sidebarSections, setSidebarSections] = useState([]);

  const visibleSections = useMemo(() => {
    if (!isQaQcWorkspace(location.pathname)) {
      return sidebarSections;
    }
    const stripped = sidebarSections.map((section) => {
      const title = (section.title || '').toLowerCase();
      if (title !== 'workspace') return section;
      const items = stripHubNavFromWorkspaceItems(section.items);
      return { ...section, items };
    });

    return stripped
      .map((section) => ({
        ...section,
        items: (section.items ?? []).filter((item) => !isTbeTqSidebarItem(item)),
      }))
      .filter((section) => {
        if (section.title === 'Administration') return false;
        if (section.title !== 'System') return true;
        const paths = (section.items ?? []).map((i) => i.path).join('|');
        if (paths.includes('/system-status') || paths.includes('/env-settings')) return false;
        return true;
      })
      .filter((section) => (section.items?.length ?? 0) > 0);
  }, [sidebarSections, location.pathname]);

  // Fetch sidebar data from API
  useEffect(() => {
    const fetchSidebar = async () => {
      try {
        const data = await getSidebarData();
        const transformed = data.map((section) => ({
          ...section,
          items: section.items.map((item) => ({
            ...item,
            label: item.label === 'General Discipline' ? 'General' : item.label,
            icon: getIconComponent(item.icon_key),
          })),
        }));
        const legacyAuditPath = `${QA_QC_BASE}/audit-log`;
        const hasAuditLog = transformed.some((section) =>
          section.items?.some((item) => item.path === MAIN_AUDIT_LOG || item.path === legacyAuditPath)
        );

        if (!hasAuditLog) {
          transformed.push({
            id: 'audit-system',
            title: 'System',
            items: [
              {
                label: 'Audit Log',
                path: MAIN_AUDIT_LOG,
                icon: getIconComponent('history'),
              },
            ],
          });
        }

        setSidebarSections(transformed);
      } catch (error) {
        console.error('Error fetching sidebar:', error);
      }
    };
    fetchSidebar();
  }, []);

  return (
    <aside id="app-sidebar" className="flex h-screen w-64 flex-col border-r border-[#c4d2f0] bg-gradient-to-b from-[#edf3ff] via-[#eaf0ff] to-[#e2ebff] text-gray-900 dark:border-dash-border dark:from-dash-surface dark:via-dash-surface dark:to-dash-bg dark:text-dash-text">
      {/* Logo */}
      <div className="border-b border-[#c4d2f0] px-4 py-4 dark:border-dash-border">
        <div className="relative overflow-hidden rounded-2xl border border-[#bfd4fb] bg-gradient-to-r from-[#f8fbff] via-[#edf4ff] to-[#e3efff] px-4 py-4 shadow-[0_6px_20px_rgba(11,77,153,0.14)] dark:border-dash-border dark:from-dash-surface-elevated dark:via-dash-surface dark:to-dash-surface">
          <div className="pointer-events-none absolute -right-4 -top-5 h-16 w-16 rounded-full bg-blue-200/40 blur-2xl dark:bg-blue-500/20" />
          <div className="relative flex items-center gap-3">
            <img
              src={brandMark}
              alt="Petrolenz"
              className="h-9 w-9 shrink-0 rounded-xl border border-[#bfd4fb] bg-white object-contain dark:border-dash-border dark:bg-dash-surface-elevated"
              width={36}
              height={36}
            />
            <div className="leading-tight">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.14em] text-[#5874aa] dark:text-blue-200/80">
                {BRAND_EYEBROW}
              </p>
              <p className="text-[1.55rem] font-black tracking-[0.08em] text-[#0B4D99] dark:text-blue-200">
                PETROLENZ
              </p>
              <p className="mt-1 text-[0.72rem] font-medium leading-snug text-[#4f6490] dark:text-blue-100/80">
                {BRAND_TAGLINE}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Sections */}
      <div className="flex-1 overflow-y-auto">
        <div className="border-b border-[#c4d2f0] bg-[#eef4ff]/90 px-4 py-3 dark:border-dash-border dark:bg-dash-surface/90">
          <NavLink to={DASHBOARD_HUB} end className={backNavClass}>
            <Home className="mr-2 h-4 w-4 shrink-0" />
            Back to main page
          </NavLink>
        </div>
        {visibleSections.map((section, sectionIndex) => (
          <SidebarSection
            key={section._id || section.id || `${section.title}-${sectionIndex}`}
            title={section.title}
            items={section.items}
          />
        ))}
      </div>
    </aside>
  );
}

function SidebarSection({ title, items }) {
  return (
    <div className="mt-6 px-4">
      <h2 className="mb-2 text-xs font-semibold uppercase text-gray-500 dark:text-dash-muted">
        {title}
      </h2>
      <nav className="space-y-1">
        {items.map((item) => renderNavLink(item))}
      </nav>
    </div>
  );
}

function renderNavLink(item) {
  const navClass = ({ isActive }) =>
    `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-[#DCEBFF] text-[#0B4D99] dark:bg-[#4E8CFB] dark:text-white'
        : 'hover:bg-[#F2F6FF] dark:hover:bg-[#2a2b4f]'
    }`;

  return (
    <Fragment key={item.path || item.label}>
      <NavLink to={item.path} end={item.path === DASHBOARD_HUB} className={navClass}>
        {item.icon}
        {item.label}
      </NavLink>
    </Fragment>
  );
} 
