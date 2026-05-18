import { useSidebarDrawer } from '@/context/SidebarDrawerContext';

/**
 * Collapsible left rail: sidebar + dashboard sit side-by-side; main content stays visible.
 */
export default function SidebarDrawer({ children, widthClass = 'w-64' }) {
  const { open } = useSidebarDrawer();

  return (
    <div
      className={`h-screen shrink-0 overflow-hidden transition-[width] duration-300 ease-out ${
        open ? widthClass : 'w-0'
      }`}
      aria-hidden={!open}
    >
      <div className={`h-full ${widthClass} shrink-0`}>{children}</div>
    </div>
  );
}
