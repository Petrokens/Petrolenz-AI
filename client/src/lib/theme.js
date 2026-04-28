/** Persisted key shared with Topbar and Settings. */
export const THEME_STORAGE_KEY = 'theme';

/** @returns {'light' | 'dark' | 'system'} */
export function getThemeMode() {
  if (typeof window === 'undefined') return 'light';
  const v = localStorage.getItem(THEME_STORAGE_KEY);
  if (v === 'light' || v === 'dark' || v === 'system') return v;
  return 'light';
}

/** Whether the UI should use dark styling for the given mode. */
export function resolveIsDark(mode = getThemeMode()) {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

/** Apply Tailwind `dark` class on `<html>`. */
export function applyDocumentTheme(mode = getThemeMode()) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', resolveIsDark(mode));
}

/**
 * Persist mode and update the document. Dispatches a window event so Topbar can refresh labels.
 * @param {'light' | 'dark' | 'system'} mode
 */
export function setThemeMode(mode) {
  localStorage.setItem(THEME_STORAGE_KEY, mode);
  applyDocumentTheme(mode);
  window.dispatchEvent(new CustomEvent('petrolenz-theme-change', { detail: { mode } }));
}
