const HOW_IT_WORKS = [  { step: 1, title: 'Upload Documents', detail: 'Add P&ID, line lists, isos, I&C, MTO, and vendor data.' },
  { step: 2, title: 'AI Extracts Data', detail: 'Tags, sizes, specs, and relationships are parsed automatically.' },
  { step: 3, title: 'Build Relationships', detail: 'An engineering graph links entities across all documents.' },
  { step: 4, title: 'Run Consistency Check', detail: 'Cross-discipline validation finds mismatches and gaps.' },
  { step: 5, title: 'Get Intelligence', detail: 'Receive coordination reports and prioritized actions.' },
];

function AiDocIllustration() {
  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-[#dbe4f0] bg-gradient-to-br from-[#f0f5ff] via-white to-[#eef6ff] p-5 dark:border-zinc-700 dark:from-zinc-900 dark:via-zinc-950 dark:to-indigo-950/40"
      aria-hidden
    >
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-400/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-8 left-0 h-20 w-20 rounded-full bg-violet-400/10 blur-2xl" />
      <div className="relative mx-auto flex h-36 max-w-[15rem] items-center justify-center">
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#1a47b8] to-[#2563eb] shadow-lg shadow-blue-900/20">
            <div className="flex h-full items-center justify-center text-xs font-bold tracking-wide text-white">AI</div>
          </div>
        </div>
        {[
          { label: 'P&ID', top: '4%', left: '8%' },
          { label: 'Datasheet', top: '8%', right: '4%' },
          { label: 'Isometric', bottom: '12%', left: '2%' },
          { label: 'MTO', bottom: '8%', right: '6%' },
        ].map((node) => (
          <div
            key={node.label}
            className="absolute rounded-xl border border-[#c7d7f5] bg-white px-2 py-1 text-[10px] font-semibold text-[#1a47b8] shadow-sm dark:border-zinc-600 dark:bg-zinc-900 dark:text-blue-200"
            style={{ top: node.top, left: node.left, right: node.right, bottom: node.bottom }}
          >
            {node.label}
          </div>
        ))}
        <svg className="absolute inset-0 h-full w-full text-[#93b4f5]/70" viewBox="0 0 240 144" fill="none">
          <path d="M120 72 L52 28" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M120 72 L188 36" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M120 72 L44 112" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
          <path d="M120 72 L196 108" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
        </svg>
      </div>
    </div>
  );
}

/** Cross-Document Intelligence — onboarding & value props (right rail). */
export default function CrossDocRightRail() {
  return (
    <aside
      className="hidden w-[min(19rem,24vw)] shrink-0 flex-col gap-4 overflow-y-auto border-l border-[#e5eaf2] bg-white p-4 lg:flex dark:border-zinc-800 dark:bg-zinc-950"
      aria-label="Cross-Document Intelligence guide"
    >
      <AiDocIllustration />

      <div className="rounded-2xl border border-[#e5eaf2] bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-[#7a8794] dark:text-zinc-500">How It Works</h3>
        <ol className="mt-3 space-y-3">
          {HOW_IT_WORKS.map((item) => (
            <li key={item.step} className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1a47b8] text-[11px] font-bold text-white">
                {item.step}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-xs font-semibold text-[#0c2340] dark:text-zinc-100">{item.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-[#5a6b7d] dark:text-zinc-400">{item.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </aside>
  );
}
