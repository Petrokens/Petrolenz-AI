import { Fragment, useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { logoutUser } from '@/services/authService';
import { getSidebarData } from '@/services/sidebarService';

import {
  Layers, Clock, User, Settings, KeyRound, PlusCircle, LogOut,
  Brain, ClipboardList, BarChart, MessageSquare, UploadCloud,
  AlertCircle, History, FileText, TrendingUp, Clipboard,
  PieChart, Server, Sliders, Flame, Wrench, Route, Building,
  Cog, Cpu, Zap, Thermometer, Activity, RadioTower, Shield, Info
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
  brain: <Brain className="w-4 h-4 mr-2" />,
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
};

// Returns a React element based on icon key
const getIconComponent = (iconKey) =>
  iconMap[iconKey?.toLowerCase()] || <Layers className="w-4 h-4 mr-2" />;

export default function Sidebar() {
  const navigate = useNavigate();
  const [sidebarSections, setSidebarSections] = useState([]);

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
        const hasAuditLog = transformed.some((section) =>
          section.items?.some((item) => item.path === '/dashboard/audit-log')
        );

        if (!hasAuditLog) {
          transformed.push({
            id: 'audit-system',
            title: 'System',
            items: [
              {
                label: 'Audit Log',
                path: '/dashboard/audit-log',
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

  // Logout
  const handleLogout = async () => {
    await logoutUser();
    navigate('/');
  };

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-[#c4d2f0] bg-gradient-to-b from-[#edf3ff] via-[#eaf0ff] to-[#e2ebff] text-gray-900 dark:border-gray-700 dark:from-[#23243a] dark:via-[#23243a] dark:to-[#1d1f32] dark:text-gray-200">
      {/* Logo */}
      <div className="border-b border-[#c4d2f0] px-4 py-4 dark:border-gray-700">
        <div className="relative overflow-hidden rounded-2xl border border-[#bfd4fb] bg-gradient-to-r from-[#f8fbff] via-[#edf4ff] to-[#e3efff] px-4 py-4 shadow-[0_6px_20px_rgba(11,77,153,0.14)] dark:border-[#3b4b76] dark:from-[#30395a] dark:via-[#2c3452] dark:to-[#28304b]">
          <div className="pointer-events-none absolute -right-4 -top-5 h-16 w-16 rounded-full bg-blue-200/40 blur-2xl dark:bg-blue-500/20" />
          <div className="relative flex items-center gap-3">
            <div className="leading-tight">
              <p className="text-[0.62rem] font-bold uppercase tracking-[0.16em] text-[#5874aa] dark:text-blue-200/80">
                AI-Powered QA/QC
              </p>
              <p className="text-[1.55rem] font-black tracking-[0.1em] text-[#0B4D99] dark:text-blue-200">
                PETROLENZ
              </p>
              <p className="mt-1 text-[0.72rem] font-medium text-[#4f6490] dark:text-blue-100/80">
                Engineering Excellence
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar Sections */}
      <div className="flex-1 overflow-y-auto">
        {sidebarSections.map((section, sectionIndex) => (
          <SidebarSection
            key={section._id || section.id || `${section.title}-${sectionIndex}`}
            title={section.title}
            items={section.items}
          />
        ))}
      </div>

      {/* Logout */}
      <div className="border-t border-[#c4d2f0] px-1 py-1 dark:border-gray-400">
        <button
          onClick={handleLogout}
          className="w-full flex items-center px-3 py-2 rounded-md text-sm font-medium text-left text-red-600 hover:bg-[#FFECEC] dark:hover:bg-[#661111]"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </button>
      </div>
    </aside>
  );
}

function SidebarSection({ title, items }) {
  return (
    <div className="mt-6 px-4">
      <h2 className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400 mb-2">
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
      <NavLink to={item.path} className={navClass}>
        {item.icon}
        {item.label}
      </NavLink>
      {item.label?.toLowerCase() === 'settings' && (
        <NavLink to="/dashboard/info" className={navClass}>
          <Info className="w-4 h-4 mr-2" />
          Info
        </NavLink>
      )}
    </Fragment>
  );
} 
