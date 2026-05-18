import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';

const SidebarDrawerContext = createContext(null);

function readDesktopSidebarOpen() {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(min-width: 1024px)').matches;
}

export function SidebarDrawerProvider({ children }) {
  const [open, setOpen] = useState(readDesktopSidebarOpen);
  const { pathname } = useLocation();

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((prev) => !prev), []);
  const openDrawer = useCallback(() => setOpen(true), []);

  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 1023px)').matches;
    if (isMobile) close();
  }, [pathname, close]);

  useEffect(() => {
    if (!open) return undefined;

    const onEscape = (event) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, [open, close]);

  const value = useMemo(
    () => ({ open, close, toggle, openDrawer }),
    [open, close, toggle, openDrawer]
  );

  return <SidebarDrawerContext.Provider value={value}>{children}</SidebarDrawerContext.Provider>;
}

export function useSidebarDrawer() {
  const ctx = useContext(SidebarDrawerContext);
  if (!ctx) {
    throw new Error('useSidebarDrawer must be used within SidebarDrawerProvider');
  }
  return ctx;
}
