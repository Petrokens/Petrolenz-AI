import { Menu, X } from 'lucide-react';
import { useSidebarDrawer } from '@/context/SidebarDrawerContext';

const variants = {
  hub: 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#d9dde2] bg-white text-[#0c2340] transition hover:bg-[#f1f4f8] dark:border-dash-border dark:bg-dash-surface-elevated dark:text-dash-text dark:hover:bg-dash-bg',
  default:
    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#cfe2ff] bg-white text-[#0B4D99] transition hover:bg-[#E6EFFF] dark:border-dash-border dark:bg-dash-surface-elevated dark:text-dash-text dark:hover:bg-dash-bg',
  tbeTq:
    'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 transition hover:bg-neutral-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800',
};

export default function SidebarMenuButton({ variant = 'default' }) {
  const { toggle, open } = useSidebarDrawer();

  return (
    <button
      type="button"
      onClick={toggle}
      className={variants[variant] ?? variants.default}
      aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
      aria-expanded={open}
      aria-controls="app-sidebar"
    >
      {open ? (
        <X className="h-[18px] w-[18px]" strokeWidth={2} />
      ) : (
        <Menu className="h-[18px] w-[18px]" strokeWidth={2} />
      )}
    </button>
  );
}
