export function SectionLabel({ children, dark = false, mutedLines = false, tone }) {
  const hero = tone === 'hero' && !dark;
  const lineClass = mutedLines
    ? dark
      ? 'bg-white/25'
      : hero
        ? 'bg-[rgba(59,130,246,0.38)]'
        : 'bg-slate-300'
    : dark
      ? 'bg-[#7eb8ff]/50'
      : 'bg-[#0b4d99]/35';
  const lineW = mutedLines ? 'w-8' : 'w-6';
  return (
    <span
      className={`inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] ${
        dark ? 'text-[#8ebfff]' : hero ? 'text-[color:var(--lp-hero-accent)]' : 'text-[#0b4d99]'
      }`}
    >
      <span className={`h-px shrink-0 ${lineW} ${lineClass}`} />
      {children}
      <span className={`h-px shrink-0 ${lineW} ${lineClass}`} />
    </span>
  );
}
