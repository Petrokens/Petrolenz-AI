import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

const VARIANT_STYLES = {
  indigo: {
    button:
      'border-indigo-200/80 bg-white/90 text-indigo-900 hover:border-indigo-300 dark:border-indigo-800/60 dark:bg-zinc-900/90 dark:text-indigo-100 dark:hover:border-indigo-600',
    menu: 'border-indigo-200/80 dark:border-indigo-800/60',
    selected: 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-100',
    hover: 'hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30',
  },
  emerald: {
    button:
      'border-emerald-200/80 bg-white/90 text-emerald-900 hover:border-emerald-300 dark:border-emerald-800/60 dark:bg-zinc-900/90 dark:text-emerald-100 dark:hover:border-emerald-600',
    menu: 'border-emerald-200/80 dark:border-emerald-800/60',
    selected: 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-100',
    hover: 'hover:bg-emerald-50/60 dark:hover:bg-emerald-950/30',
  },
  rose: {
    button:
      'border-rose-200/80 bg-white/90 text-rose-900 hover:border-rose-300 dark:border-rose-800/60 dark:bg-zinc-900/90 dark:text-rose-100 dark:hover:border-rose-600',
    menu: 'border-rose-200/80 dark:border-rose-800/60',
    selected: 'bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-100',
    hover: 'hover:bg-rose-50/60 dark:hover:bg-rose-950/30',
  },
};

export default function WorkspaceComposerDropdown({
  id,
  label,
  value,
  options,
  onChange,
  renderOption,
  variant = 'indigo',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.indigo;

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const selected = options.find((o) => o.id === value || o.value === value || o === value);
  const display =
    renderOption?.(selected) ||
    selected?.label ||
    selected?.hint ||
    (typeof selected === 'string' ? selected : value);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        id={id}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex max-w-[11rem] items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm transition sm:max-w-none ${styles.button}`}
      >
        <span className="truncate">
          {label}: {display}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 opacity-70 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open ? (
        <ul
          role="listbox"
          aria-labelledby={id}
          className={`absolute bottom-full left-0 z-30 mb-2 max-h-64 w-[min(18rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border bg-white py-1 shadow-xl dark:bg-zinc-900 ${styles.menu}`}
        >
          {options.map((option) => {
            const optionId = option.id ?? option.value ?? option;
            const optionLabel =
              renderOption?.(option) || option.label || option.hint || (typeof option === 'string' ? option : optionId);
            const isSelected = optionId === value || option === value;
            return (
              <li key={optionId} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(optionId === option ? option : optionId);
                    setOpen(false);
                  }}
                  className={`flex w-full flex-col gap-0.5 px-3 py-2 text-left text-xs transition ${
                    isSelected
                      ? styles.selected
                      : `text-neutral-700 dark:text-zinc-300 ${styles.hover}`
                  }`}
                >
                  <span className="font-semibold">{option.label || optionLabel}</span>
                  {option.hint ? (
                    <span className="text-[10px] font-normal text-neutral-500 dark:text-zinc-500">{option.hint}</span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
