import { ADMIN_SIDEBAR_ITEMS, MODULE_ACCESS_ITEMS } from '@/lib/adminSidebarAccess';

/**
 * Checklist for Product hub modules + Administration sidebar items.
 */
export default function AdminSidebarAccessPicker({
  selectedKeys = [],
  onChange,
  disabled = false,
  locked = false,
  title = 'Workspace access',
  hint = 'Choose which Product hub modules and Administration links this user can see.',
}) {
  const selected = new Set(selectedKeys);
  const allKeys = [...MODULE_ACCESS_ITEMS, ...ADMIN_SIDEBAR_ITEMS].map((item) => item.key);

  const emit = (nextSet) => {
    if (!onChange) return;
    onChange(allKeys.filter((key) => nextSet.has(key)));
  };

  const toggle = (key) => {
    if (disabled || locked || !onChange) return;
    const next = new Set(selected);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    emit(next);
  };

  const setGroup = (keys, enabled) => {
    if (disabled || locked || !onChange) return;
    const next = new Set(selected);
    for (const key of keys) {
      if (enabled) next.add(key);
      else next.delete(key);
    }
    emit(next);
  };

  const renderGroup = (heading, items) => (
    <div className="rounded-xl border border-slate-200/80 bg-white/60 p-3 dark:border-slate-700 dark:bg-[#1a2132]/60">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{heading}</p>
        {!locked ? (
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              onClick={() => setGroup(items.map((item) => item.key), true)}
              disabled={disabled}
              className="font-medium text-[#0B4D99] hover:underline disabled:opacity-50 dark:text-blue-300"
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setGroup(items.map((item) => item.key), false)}
              disabled={disabled}
              className="font-medium text-slate-500 hover:underline disabled:opacity-50 dark:text-slate-400"
            >
              None
            </button>
          </div>
        ) : null}
      </div>
      <ul className="space-y-1.5">
        {items.map((item) => {
          const checked = locked || selected.has(item.key);
          return (
            <li key={item.key}>
              <label
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm transition ${
                  disabled || locked
                    ? 'cursor-default opacity-80'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-[#0B4D99] focus:ring-[#0B4D99]"
                  checked={checked}
                  disabled={disabled || locked}
                  onChange={() => toggle(item.key)}
                />
                <span className="text-slate-700 dark:text-slate-200">{item.label}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white/80 p-3.5 dark:border-slate-700 dark:bg-[#1a2132]">
      <div className="mb-3">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{title}</p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
      </div>

      {locked ? (
        <p className="mb-3 rounded-lg bg-violet-50 px-2.5 py-1.5 text-xs text-violet-800 dark:bg-violet-900/30 dark:text-violet-200">
          masteradmin@petrolenz.com always has full module and Administration access.
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        {renderGroup('Product hub modules', MODULE_ACCESS_ITEMS)}
        {renderGroup('Administration', ADMIN_SIDEBAR_ITEMS)}
      </div>
    </div>
  );
}
