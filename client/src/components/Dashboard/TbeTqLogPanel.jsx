function formatLogLine(line) {
  if (!line || typeof line !== 'string') return '';
  return line
    .replace(/https?:\/\/[^\s]+/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function classifyLogLine(text) {
  const t = text.toLowerCase();
  if (/\berror\b|failed|failure|could not/i.test(t)) return 'error';
  if (/complete|success|persisted|saved|report id:|done\b/i.test(t)) return 'success';
  if (/warn|skipped|budget|trimmed/i.test(t)) return 'warn';
  if (
    /extract|ocr|pars|reading page|ai |engine|submit|prepar|stream|fast extraction|parallel/i.test(t)
  ) {
    return 'info';
  }
  return 'default';
}

const LINE_TONE = {
  error: 'text-rose-400',
  success: 'text-emerald-400',
  warn: 'text-amber-300',
  info: 'text-cyan-300',
  default: 'text-slate-300/95',
};

const LINE_PREFIX = {
  error: '!',
  success: '✓',
  warn: '!',
  info: '›',
  default: '·',
};

const STATUS_STYLES = {
  Standby: {
    badge: 'bg-zinc-700/90 text-zinc-200 ring-1 ring-zinc-600/80',
    dot: 'bg-zinc-400',
  },
  Working: {
    badge: 'bg-amber-500/25 text-amber-200 ring-1 ring-amber-400/60',
    dot: 'bg-amber-400 animate-pulse',
  },
  Done: {
    badge: 'bg-emerald-500/25 text-emerald-200 ring-1 ring-emerald-400/60',
    dot: 'bg-emerald-400',
  },
};

/** Shared terminal-style log for the layout right rail. */
export default function TbeTqLogPanel({
  logs,
  logStatus,
  activityRef,
  className = '',
  listClassName = '',
}) {
  const statusKey = STATUS_STYLES[logStatus] ? logStatus : 'Standby';
  const statusStyle = STATUS_STYLES[statusKey];

  return (
    <div
      className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#0c1018] shadow-lg shadow-black/30 ${className}`.trim()}
    >
      <div className="flex items-center gap-2 border-b border-zinc-800/90 bg-[#141a24] px-3 py-2">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-rose-500/90" aria-hidden />
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400/90" aria-hidden />
        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500/90" aria-hidden />
        <span className="ml-1 truncate font-mono text-[10px] text-zinc-500">petrolenz-tbe-tq</span>
      </div>

      <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-2.5">
        <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-400/90">
          Log
        </h3>
        <span
          className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${statusStyle.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`} aria-hidden />
          {logStatus}
        </span>
      </div>

      <div
        ref={activityRef}
        className={`min-h-0 flex-1 overflow-y-auto bg-[#060a10] px-3 py-3 font-mono text-[11px] leading-relaxed sm:text-xs ${listClassName}`.trim()}
      >
        {logs.length === 0 ? (
          <p className="text-zinc-600">
            <span className="text-emerald-500/80">$</span> waiting for run…
          </p>
        ) : (
          <ul className="space-y-1">
            {logs.map((line, i) => {
              const text = formatLogLine(line);
              if (!text) return null;
              const tone = classifyLogLine(text);
              return (
                <li key={`${i}-${text.slice(0, 24)}`} className={`flex gap-2 ${LINE_TONE[tone]}`}>
                  <span className="shrink-0 select-none opacity-70" aria-hidden>
                    {LINE_PREFIX[tone]}
                  </span>
                  <span className="min-w-0 break-words">{text}</span>
                </li>
              );
            })}
          </ul>
        )}
        {logStatus === 'Working' ? (
          <span
            className="mt-2 inline-block h-3.5 w-2 animate-pulse bg-emerald-400/90 align-middle"
            aria-hidden
          />
        ) : null}
      </div>
    </div>
  );
}
