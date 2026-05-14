import { useMemo, useState } from 'react';
import {
  BookOpen,
  ClipboardList,
  FileStack,
  FlaskConical,
  LayoutDashboard,
  ListChecks,
  PlayCircle,
} from 'lucide-react';
import Process from './Process';

const TBE_DOCUMENT_TYPES = [
  'Vendor technical + commercial proposal',
  'Material requisition (MR) / scope & specifications',
  'Equipment datasheet (process, design, MOC)',
  'Project / client specifications (codes & standards)',
  'P&ID / GA / interface drawings',
  'AVL / sub-supplier requirements',
  'Commercial terms (delivery, payment, warranty, Incoterms, LDs)',
  'Bid tabulation / clarification bundle (multi-vendor)',
  'Technical correspondence / TQ register extract',
];

const INPUT_CHECKLIST = [
  { title: 'Vendor offer', detail: 'Technical and commercial proposal, deviations, exceptions.' },
  { title: 'MR', detail: 'Scope, line items, requisition references.' },
  { title: 'Equipment datasheet', detail: 'Process parameters, design conditions, MOC.' },
  { title: 'Project specifications', detail: 'Client specs, ASME / API / ISO / IS as applicable.' },
  { title: 'P&ID / GA', detail: 'Interfaces, instrumentation, tie-ins.' },
  { title: 'AVL / sub-suppliers', detail: 'Approved vendors and delegation rules.' },
  { title: 'Commercial terms', detail: 'Delivery, payment, warranty, Incoterms, LDs.' },
];

const EVALUATION_CATEGORIES = [
  'General information',
  'Scope of work',
  'Operating conditions (flow, P/T, fluid, ambient, duty)',
  'Design conditions (design P/T, MDMT, codes, MOC, relief)',
  'Technical parameters',
  'Mechanical',
  'Electrical',
  'Instrumentation & controls',
  'Inspection & testing',
  'Documentation',
  'Commercial',
];

const METHODOLOGY_STEPS = [
  {
    title: 'Requirement extraction',
    body:
      'Build a golden requirement list from MR, datasheet, and specs. Tag [M] mandatory, [D] desirable, [I] informational. Extract operating and design envelopes with tolerances.',
  },
  {
    title: 'Vendor mapping',
    body:
      'Map each requirement to the vendor response. Flag missing, vague, deviated, or compliant text. Cross-check vendor operating envelope vs duty points.',
  },
  {
    title: 'Gap analysis',
    body:
      'Assess safety, operability, maintainability, cost, and schedule. Check design pressure margin, MDMT vs site minimum, and fluid compatibility (H₂S, CO₂, chlorides).',
  },
  {
    title: 'Query prioritization',
    body: 'Critical (blocks approval), important (documentation / minor performance), informational (records).',
  },
  {
    title: 'Recommendation',
    body: 'Overall score, critical non-conformances, conditional items, and Approve / Approve with queries / Reject with rationale.',
  },
];

const DELIVERABLE_SECTIONS = [
  { name: 'TBE cover sheet', detail: 'Field | Value — project, package, document no., vendor, MR, datasheet, rev/date, sign-off placeholders.' },
  {
    name: 'Compliance matrix',
    detail:
      'Pipe table: Sl. No | Category | Required spec | Vendor response | Petrokens/OSWAL response | Clarification needed? | Status | Reference | Remarks | TQ Ref',
  },
  { name: 'Deviation & risk log', detail: 'Only when deviations exist; else state explicitly.' },
  { name: 'Summary & recommendation', detail: 'Score %, critical NCs, conditional acceptances, emoji recommendation, executive justification.' },
  { name: 'Technical queries (TQ)', detail: 'Numbered, imperative, one issue each, clause/page cite, quantitative where possible.' },
  { name: 'Commercial queries (CQ)', detail: 'Delivery, warranty, spares, LDs, payment, Incoterms, site support, training.' },
  {
    name: 'Appendix',
    detail: 'Condition summary table (Parameter | Required | Vendor | Margin | Status). Operating vs design comparison when >3 condition deviations.',
  },
];

const COMPLIANCE_LEGEND = [
  { icon: '✅', label: 'Compliant', sub: 'Meets or exceeds' },
  { icon: '⚠️', label: 'Partial', sub: 'Minor deviation — justify in remarks' },
  { icon: '❌', label: 'Non-compliant', sub: 'Critical — reject / hold' },
  { icon: '❓', label: 'Not stated', sub: 'Needs TQ' },
  { icon: '➖', label: 'N/A', sub: 'Not relevant to this offer' },
];

function TabButton({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
        active
          ? 'border-[#1e4d73] bg-[#1e4d73] text-white shadow-md'
          : 'border-[#c4d2f0] bg-white text-[#0f1d44] hover:border-[#1e4d73]/40 hover:bg-[#f4f7fb] dark:border-[#2a3460] dark:bg-[#0d1431] dark:text-[#e9edff] dark:hover:bg-[#121a3d]'
      }`}
    >
      <Icon className="h-4 w-4 shrink-0 opacity-90" aria-hidden />
      {children}
    </button>
  );
}

export default function TbeTqDashboard() {
  const [tab, setTab] = useState('run');
  const todayLine = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    []
  );

  return (
    <div className="space-y-6 p-4 text-gray-800 dark:text-[#d6dcff] md:p-6">
      <section className="overflow-hidden rounded-2xl border border-[#c4d2f0] bg-gradient-to-br from-white via-[#f8fafc] to-[#e8eef7] shadow-lg dark:border-[#243058] dark:from-[#0d1431] dark:via-[#0a1028] dark:to-[#060b18]">
        <div className="border-b border-[#d5e0f5] px-5 py-5 dark:border-[#243058] sm:px-8 sm:py-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1e4d73] text-white shadow-md">
                <LayoutDashboard className="h-6 w-6" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5a6b7d] dark:text-[#8b9cc4]">
                  TBE &amp; TQ workspace
                </p>
                <h1 className="mt-1 font-serif text-2xl font-normal tracking-tight text-[#0c2340] dark:text-[#f0f4ff] sm:text-3xl">
                  Technical bid evaluation &amp; vendor queries
                </h1>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#4a5563] dark:text-[#a8b6d8]">
                  Oil &amp; gas / EPC–style audit trail: compare vendor offers to MR, datasheets, and project specs; capture
                  operating and design conditions; emit Excel-friendly matrices, deviation logs, TQs, CQs, and a condition
                  summary appendix. Upload the primary package below; attach MR, datasheet, or specs as a support file when
                  they live in separate PDFs.
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-[#d9dde2] bg-white/90 px-4 py-3 text-right text-xs dark:border-[#2f3d68] dark:bg-[#0d1431]/80">
              <p className="font-semibold uppercase tracking-wider text-[#7a8794]">Evaluation date</p>
              <p className="mt-1 text-sm font-semibold text-[#0c2340] dark:text-[#e9edff]">{todayLine}</p>
            </div>
          </div>

          <nav className="mt-6 flex flex-wrap gap-2" aria-label="TBE dashboard sections">
            <TabButton active={tab === 'run'} onClick={() => setTab('run')} icon={PlayCircle}>
              Run analysis
            </TabButton>
            <TabButton active={tab === 'inputs'} onClick={() => setTab('inputs')} icon={FileStack}>
              Inputs checklist
            </TabButton>
            <TabButton active={tab === 'deliverables'} onClick={() => setTab('deliverables')} icon={ClipboardList}>
              Deliverable structure
            </TabButton>
            <TabButton active={tab === 'method'} onClick={() => setTab('method')} icon={FlaskConical}>
              Methodology
            </TabButton>
            <TabButton active={tab === 'matrix'} onClick={() => setTab('matrix')} icon={ListChecks}>
              Compliance legend
            </TabButton>
            <TabButton active={tab === 'categories'} onClick={() => setTab('categories')} icon={BookOpen}>
              Matrix categories
            </TabButton>
          </nav>
        </div>
      </section>

      {tab === 'run' ? (
        <Process
          workflow="tbe_tq"
          reportCategory="TBE / Procurement"
          documentTypes={TBE_DOCUMENT_TYPES}
          documentTypeFieldLabel="Primary document / package type"
          supportModalDescription="Typical pairs: vendor proposal + MR; proposal + datasheet; tabulation + MR. Improves operating/design cross-checks and TQ traceability."
          pageTitle="TBE & TQ generator"
          pageDescription="Main file: vendor proposal, combined bid, or evaluation workbook. Optional second file: MR, datasheet, or client spec for side-by-side compliance."
          generateButtonLabel="Generate TBE package (cover sheet → CQ)"
          generatingButtonLabel="Building TBE matrix, deviations, TQs & CQs…"
          initialLogs={[
            'Petrolenz TBE & TQ Engine — Ready',
            'Awaiting bid package. Tip: attach MR or datasheet as support for full operating/design review.',
          ]}
        />
      ) : null}

      {tab === 'inputs' ? (
        <div className="rounded-2xl border border-[#c4d2f0] bg-white p-6 shadow-sm dark:border-[#202a57] dark:bg-[#0d1431]">
          <h2 className="text-lg font-semibold text-[#0f1d44] dark:text-[#e9edff]">Inputs you can supply</h2>
          <p className="mt-2 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">
            The model works from extracted text. More aligned inputs yield tighter compliance rows and fewer “not stated”
            flags.
          </p>
          <ol className="mt-5 space-y-3">
            {INPUT_CHECKLIST.map((item, i) => (
              <li
                key={item.title}
                className="flex gap-3 rounded-xl border border-[#e2e9fb] bg-[#f8fbff] px-4 py-3 dark:border-[#2a3460] dark:bg-[#10193b]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1e4d73] text-xs font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium text-[#0f1d44] dark:text-[#e9edff]">{item.title}</p>
                  <p className="mt-0.5 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {tab === 'deliverables' ? (
        <div className="rounded-2xl border border-[#c4d2f0] bg-white p-6 shadow-sm dark:border-[#202a57] dark:bg-[#0d1431]">
          <h2 className="text-lg font-semibold text-[#0f1d44] dark:text-[#e9edff]">Engine output sequence</h2>
          <p className="mt-2 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">
            Reports follow this order for copy-paste into Excel or Word: assumptions → cover sheet → matrix → deviations →
            summary → TQ → CQ → appendix → disclaimer.
          </p>
          <ul className="mt-5 space-y-3">
            {DELIVERABLE_SECTIONS.map((s, idx) => (
              <li
                key={s.name}
                className="flex gap-3 border-l-4 border-[#1e4d73] pl-4"
              >
                <span className="text-xs font-bold tabular-nums text-[#1e4d73] dark:text-[#7eb8e8]">{idx + 1}</span>
                <div>
                  <p className="font-semibold text-[#0f1d44] dark:text-[#e9edff]">{s.name}</p>
                  <p className="mt-1 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">{s.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {tab === 'method' ? (
        <div className="rounded-2xl border border-[#c4d2f0] bg-white p-6 shadow-sm dark:border-[#202a57] dark:bg-[#0d1431]">
          <h2 className="text-lg font-semibold text-[#0f1d44] dark:text-[#e9edff]">Evaluation methodology</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {METHODOLOGY_STEPS.map((step, i) => (
              <article
                key={step.title}
                className="rounded-xl border border-[#e2e9fb] bg-[#f8fbff] p-4 dark:border-[#2a3460] dark:bg-[#10193b]"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#1e4d73]">Step {i + 1}</p>
                <h3 className="mt-1 font-semibold text-[#0f1d44] dark:text-[#e9edff]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5d6f9d] dark:text-[#9aa8d6]">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'matrix' ? (
        <div className="rounded-2xl border border-[#c4d2f0] bg-white p-6 shadow-sm dark:border-[#202a57] dark:bg-[#0d1431]">
          <h2 className="text-lg font-semibold text-[#0f1d44] dark:text-[#e9edff]">Compliance status tokens</h2>
          <p className="mt-2 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">These strings are enforced in generated matrices.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COMPLIANCE_LEGEND.map((row) => (
              <div
                key={row.label}
                className="rounded-xl border border-[#e2e9fb] bg-[#f8fbff] px-4 py-3 dark:border-[#2a3460] dark:bg-[#10193b]"
              >
                <p className="text-2xl">{row.icon}</p>
                <p className="mt-1 font-semibold text-[#0f1d44] dark:text-[#e9edff]">{row.label}</p>
                <p className="text-xs text-[#5d6f9d] dark:text-[#9aa8d6]">{row.sub}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === 'categories' ? (
        <div className="rounded-2xl border border-[#c4d2f0] bg-white p-6 shadow-sm dark:border-[#202a57] dark:bg-[#0d1431]">
          <h2 className="text-lg font-semibold text-[#0f1d44] dark:text-[#e9edff]">Compliance matrix categories</h2>
          <p className="mt-2 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">
            Rows are adapted to the package; operating and design blocks are always evaluated when data exists in the upload.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {EVALUATION_CATEGORIES.map((c) => (
              <li
                key={c}
                className="rounded-lg border border-[#e2e9fb] bg-[#f8fbff] px-3 py-2 text-sm font-medium text-[#1a3062] dark:border-[#2a3460] dark:bg-[#10193b] dark:text-[#d6defe]"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
