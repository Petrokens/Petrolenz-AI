import { useEffect } from 'react';
import Sidebar from '@/components/dashboard/Sidebar';
import Topbar from '@/components/dashboard/Topbar';
import { Outlet } from 'react-router-dom';
import { applyDocumentTheme, getThemeMode } from '@/lib/theme';

export default function DashboardLayout() {
  useEffect(() => {
    applyDocumentTheme();

    if (getThemeMode() !== 'system') return undefined;

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyDocumentTheme('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F2F6FF] dark:bg-[#0f0f1b] text-gray-900 dark:text-white">
      <Sidebar />

      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
