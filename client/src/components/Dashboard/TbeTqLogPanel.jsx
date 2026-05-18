function formatLogLine(line) {
  if (!line || typeof line !== 'string') return '';
  return line
    .replace(/https?:\/\/[^\s]+/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Shared log list UI for the layout right rail. */
export default function TbeTqLogPanel({
  logs,
  logStatus,
  activityRef,
  className = '',
  listClassName = '',
}) {
  return (
    <div className={`flex min-h-0 flex-1 flex-col ${className}`.trim()}>
      <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
        <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Log</h3>
        <span className="rounded-md bg-stone-200/80 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-stone-700 dark:bg-zinc-800 dark:text-zinc-300">
          {logStatus}
        </span>
      </div>
      <ul
        ref={activityRef}
        className={`min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 py-4 text-base leading-relaxed ${listClassName}`.trim()}
      >
        {logs.map((line, i) => {
          const text = formatLogLine(line);
          if (!text) return null;
          return (
            <li
              key={`${i}-${text.slice(0, 24)}`}
              className="relative border-l-2 border-amber-400/60 pl-3 text-stone-700 dark:border-amber-500/50 dark:text-zinc-300"
            >
              <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-amber-500" aria-hidden />
              <span className="leading-snug">{text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
