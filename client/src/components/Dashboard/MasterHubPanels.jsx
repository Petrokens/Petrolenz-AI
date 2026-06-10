import { ArrowUpRight, CheckCircle2, Circle, Loader2 } from 'lucide-react';

export function PlatformStatusBar() {
  const items = [
    { label: 'Platform', status: 'Operational', ok: true },
    { label: 'AI engines', status: 'Ready', ok: true },
    { label: 'Report storage', status: 'Connected', ok: true },
  ];

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#d9dde2] bg-white/80 px-4 py-2.5 backdrop-blur-sm dark:border-dash-border dark:bg-dash-surface/80">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-2 text-xs font-medium text-[#4a5563] dark:text-dash-muted">
          {item.ok ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden />
          ) : (
            <Circle className="h-3.5 w-3.5 text-amber-500" aria-hidden />
          )}
          <span className="text-[#7a8794] dark:text-dash-muted">{item.label}</span>
          <span className="font-semibold text-[#0c2340] dark:text-dash-text">{item.status}</span>
        </span>
      ))}
    </div>
  );
}

export function MetricCard({ label, value, sub, icon: Icon, tone, loading }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#d9dde2] bg-white p-4 shadow-sm transition hover:border-[#0c2340]/15 hover:shadow-md dark:border-dash-border dark:bg-dash-surface dark:hover:border-dash-accent/40">
      <div className={`mb-3 inline-flex rounded-xl p-2.5 ${tone}`}>
        <Icon className="h-4 w-4" aria-hidden />
      </div>
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#7a8794] dark:text-dash-muted">{label}</p>
      <p className="mt-1 flex min-h-[2rem] items-center text-2xl font-bold tabular-nums text-[#0c2340] dark:text-dash-text">
        {loading ? <Loader2 className="h-6 w-6 animate-spin text-[#7a8794]" aria-label="Loading" /> : value}
      </p>
      {sub ? <p className="mt-0.5 text-[11px] text-[#5a6b7d] dark:text-dash-muted">{sub}</p> : null}
    </div>
  );
}

export function QuickLauncher({ products, onOpen }) {
  return (
    <div className="rounded-2xl border border-[#d9dde2] bg-gradient-to-r from-[#f8fafc] via-white to-[#f0f5ff] p-4 dark:border-dash-border dark:from-dash-surface dark:via-dash-bg dark:to-dash-bg">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#7a8794] dark:text-dash-muted">Quick launch</p>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {products.map((p) => {
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onOpen(p.to)}
              className={`group flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition hover:shadow-md ${p.quickClass}`}
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${p.iconWrapClass}`}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <span className="min-w-0 pr-1">
                <span className="block text-xs font-bold text-[#0c2340] dark:text-zinc-100">{p.shortTitle || p.title}</span>
                <span className="block text-[10px] text-[#7a8794] dark:text-zinc-500">{p.category}</span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" aria-hidden />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function SystemModulesTable({ products, onOpen }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#d9dde2] bg-white shadow-sm dark:border-dash-border dark:bg-dash-surface">
      <div className="border-b border-[#eef1f4] px-5 py-4 dark:border-zinc-800">
        <h2 className="text-sm font-bold text-[#0c2340] dark:text-dash-text">Engineering intelligence modules</h2>
        <p className="mt-0.5 text-xs text-[#5a6b7d] dark:text-dash-muted">Registered workspaces on this platform instance</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#eef1f4] bg-[#f8fafc] text-[10px] font-bold uppercase tracking-wide text-[#7a8794] dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-500">
              <th className="px-5 py-3">Module</th>
              <th className="px-5 py-3">Category</th>
              <th className="px-5 py-3">Capability</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, i) => (
              <tr
                key={p.id}
                className="border-b border-[#eef1f4] last:border-0 transition hover:bg-[#f8fafc] dark:border-zinc-800/80 dark:hover:bg-zinc-900/40"
              >
                <td className="px-5 py-3.5">
                  <span className="font-semibold text-[#0c2340] dark:text-zinc-100">
                    <span className="mr-2 font-mono text-[10px] text-[#7a8794]">{String(i + 1).padStart(2, '0')}</span>
                    {p.title}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${p.categoryClass}`}>
                    {p.category}
                  </span>
                </td>
                <td className="max-w-xs px-5 py-3.5 text-xs text-[#5a6b7d] dark:text-zinc-400">{p.subtitle}</td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onOpen(p.to)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0c2340] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14324d] dark:bg-sky-700 dark:hover:bg-sky-600"
                  >
                    Open
                    <ArrowUpRight className="h-3 w-3" aria-hidden />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ProductCard({ product, index, reportCount, statsLoading, onOpen }) {
  const Icon = product.icon;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#d9dde2] bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0c2340]/20 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600 dark:hover:shadow-black/40">
      <div className={`h-1 w-full ${product.topStripeClass}`} aria-hidden />
      <div className="absolute right-4 top-4 font-mono text-[10px] font-bold text-[#d9dde2] dark:text-zinc-700">
        {String(index + 1).padStart(2, '0')}
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex gap-4">
          <span
            className={`inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-sm ring-1 ring-black/5 ${product.iconWrapClass}`}
          >
            <Icon className="h-7 w-7" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${product.categoryClass}`}>
                {product.category}
              </span>
              <span className="rounded border border-[#d9dde2] bg-[#f4f6f8] px-2 py-0.5 text-[10px] font-semibold text-[#0c2340] dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                {product.badge}
              </span>
            </div>
            <h3 className="mt-2 text-xl font-bold tracking-tight text-[#0c2340] dark:text-zinc-50">{product.title}</h3>
            <p className="text-sm font-medium text-[#5a6b7d] dark:text-zinc-400">{product.subtitle}</p>
          </div>
        </div>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-[#4a5563] dark:text-zinc-400">{product.description}</p>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {product.highlights.map((line) => (
            <span
              key={line}
              className="rounded-lg border border-[#eef1f4] bg-[#f8fafc] px-2 py-1.5 text-center text-[10px] font-semibold text-[#0c2340] dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300"
            >
              {line}
            </span>
          ))}
        </div>

        {product.reportKey ? (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#eef1f4] bg-[#f8fafc] px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/40">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-[#7a8794]">Stored reports</span>
            <span className="text-sm font-bold tabular-nums text-[#0c2340] dark:text-zinc-100">
              {statsLoading ? '—' : reportCount ?? 0}
            </span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => onOpen(product.to)}
          className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold text-white shadow-md transition hover:brightness-110 ${product.ctaClass}`}
        >
          Open workspace
          <ArrowUpRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </article>
  );
}

/** Hub-and-spoke anchor points (viewBox 0–100) — kept in sync with NODE_LAYOUT below */
const PLATFORM_MAP_SPOKES = [
  { id: 'qaqc', cx: 14, cy: 18 },
  { id: 'tbe-tq', cx: 14, cy: 42 },
  { id: 'cross-doc', cx: 14, cy: 66 },
  { id: 'constructability', cx: 86, cy: 18 },
  { id: 'revision-impact', cx: 86, cy: 42 },
  { id: 'eci', cx: 86, cy: 66 },
  { id: 'pci', cx: 32, cy: 90 },
  { id: 'pri', cx: 68, cy: 90 },
];

const NODE_LAYOUT = {
  qaqc: { label: 'QA / QC', side: 'left', top: '16%' },
  'tbe-tq': { label: 'TBE & TQ', side: 'left', top: '40%' },
  'cross-doc': { label: 'Cross-Doc', side: 'left', top: '64%' },
  constructability: { label: 'Construct.', side: 'right', top: '16%' },
  'revision-impact': { label: 'Rev. Impact', side: 'right', top: '40%' },
  eci: { label: 'ECI Copilot', side: 'right', top: '64%' },
  pci: { label: 'PCI Controls', side: 'center-left', top: '88%' },
  pri: { label: 'PRI Risk', side: 'center-right', top: '88%' },
};

const HUB_X = 50;
const HUB_Y = 50;

export function PlatformArchitectureViz({ products = [], onOpen }) {
  const productById = Object.fromEntries(products.map((p) => [p.id, p]));

  return (
    <div className="flex min-h-[320px] flex-col overflow-hidden rounded-2xl border border-[#d9dde2] bg-gradient-to-br from-[#0c2340] via-[#14324d] to-[#1a3a5c] shadow-lg dark:border-zinc-800">
      <div className="relative z-10 shrink-0 px-6 pt-6 pb-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300/90">Platform map</p>
        <p className="mt-1 text-lg font-bold leading-snug text-white sm:text-xl">Unified EPC intelligence layer</p>
      </div>

      <div className="relative min-h-[240px] flex-1 px-4 pb-6 sm:min-h-[260px]">
        {/* Connector lines */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full text-sky-300/50"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden
        >
          <defs>
            <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(147,197,253,0.25)" />
              <stop offset="100%" stopColor="rgba(147,197,253,0)" />
            </radialGradient>
          </defs>
          <circle cx={HUB_X} cy={HUB_Y} r={38} fill="url(#hubGlow)" />
          <circle cx={HUB_X} cy={HUB_Y} r={28} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.4" />
          <circle cx={HUB_X} cy={HUB_Y} r={20} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.35" />
          <circle cx={HUB_X} cy={HUB_Y} r={12} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.35" />
          {PLATFORM_MAP_SPOKES.map((spoke) => (
            <line
              key={spoke.id}
              x1={HUB_X}
              y1={HUB_Y}
              x2={spoke.cx}
              y2={spoke.cy}
              stroke="currentColor"
              strokeWidth="0.35"
              strokeOpacity="0.55"
            />
          ))}
        </svg>

        {/* Central hub */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 flex h-[5.5rem] w-[5.5rem] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-white/25 bg-white/[0.08] text-center shadow-[0_0_32px_rgba(56,189,248,0.15)] backdrop-blur-md sm:h-24 sm:w-24"
          aria-hidden
        >
          <span className="text-sm font-bold leading-tight tracking-tight text-white sm:text-base">PetroLenz</span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-white/65 sm:text-[11px]">
            AI Hub
          </span>
        </div>

        {/* Module nodes */}
        {PLATFORM_MAP_SPOKES.map((spoke) => {
          const layout = NODE_LAYOUT[spoke.id];
          const product = productById[spoke.id];
          if (!layout) return null;

          const sideClass =
            layout.side === 'left'
              ? 'left-[4%] sm:left-[6%] -translate-y-1/2'
              : layout.side === 'center'
                ? 'left-1/2 -translate-x-1/2 -translate-y-1/2'
                : layout.side === 'center-left'
                  ? 'left-[28%] -translate-x-1/2 -translate-y-1/2'
                  : layout.side === 'center-right'
                    ? 'left-[72%] -translate-x-1/2 -translate-y-1/2'
                    : 'right-[4%] sm:right-[6%] -translate-y-1/2';

          return (
            <button
              key={spoke.id}
              type="button"
              onClick={() => product?.to && onOpen?.(product.to)}
              disabled={!product?.to}
              className={`absolute z-30 min-w-[5.5rem] -translate-y-1/2 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-center text-[11px] font-semibold text-white shadow-sm backdrop-blur-md transition hover:border-sky-300/50 hover:bg-white/20 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/80 disabled:cursor-default disabled:opacity-60 sm:min-w-[6.25rem] sm:px-3.5 sm:py-2.5 sm:text-xs ${sideClass}`}
              style={{ top: layout.top }}
              title={product?.title ?? layout.label}
            >
              {layout.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
