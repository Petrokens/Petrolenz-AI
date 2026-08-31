import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardCheck,
  FileDiff,
  Gauge,
  GitCompareArrows,
  HardHat,
  MessageSquare,
  Route,
  ShieldAlert,
} from 'lucide-react';
import {
  QA_QC_PROCESS,
  TBE_TQ_DASHBOARD,
  CROSS_DOC_DASHBOARD,
  CONSTRUCTABILITY_DASHBOARD,
  REVISION_IMPACT_DASHBOARD,
  ECI_DASHBOARD,
  PCI_DASHBOARD,
  PRI_DASHBOARD,
} from '@/lib/dashboardPaths';

const stats = [
  { value: '8', label: 'Production modules' },
  { value: '5 + 3', label: 'Upload-to-report + AI copilots' },
  { value: 'EPC', label: 'Engineering to delivery' },
];

const capabilityCards = [
  {
    title: 'Engineering assurance',
    description:
      'Discipline-specific QA/QC, cross-document coordination, constructability review, and revision-impact analysis on real project deliverables.',
  },
  {
    title: 'Procurement intelligence',
    description:
      'Evaluate vendor bid packages in one run — compliance matrix, deviations, TQ/CQ letters, and a vendor recommendation with Excel and PDF export.',
  },
  {
    title: 'Project controls & risk',
    description:
      'Schedule health, EVA (SPI/CPI), forecasting, Top-20 risks, cascade analysis, and 30/60/90-day early warnings from project evidence.',
  },
  {
    title: 'AI copilots with history',
    description:
      'Engineering, controls, and risk copilots with optional document attach, structured answers, stored sessions, and audit-ready PDF/Excel export.',
  },
];

const modules = [
  {
    num: '01',
    title: 'QA / QC',
    subtitle: 'Multi-discipline engineering assurance',
    description:
      'Upload an engineering deliverable and get a scored compliance report with Critical / Major / Minor findings across process, piping, mechanical, electrical, I&C, HVAC, telecom, HSE, and civil.',
    pattern: 'Upload → Report',
    to: QA_QC_PROCESS,
    icon: ClipboardCheck,
  },
  {
    num: '02',
    title: 'TBE & TQ',
    subtitle: 'Technical bid evaluation & queries',
    description:
      'Compare vendor packages against the MR. Produce a compliance matrix, TQ/CQ list, deviations, and a ranked vendor recommendation in a single run.',
    pattern: 'Upload → Report',
    to: TBE_TQ_DASHBOARD,
    icon: Route,
  },
  {
    num: '03',
    title: 'Cross-Document Intelligence',
    subtitle: 'Interdisciplinary coordination',
    description:
      'Scan interconnected packages (P&ID, line lists, isometrics, I&C, MTO) and surface tag mismatches, spec gaps, and coordination issues before IDC.',
    pattern: 'Upload → Dashboard',
    to: CROSS_DOC_DASHBOARD,
    icon: GitCompareArrows,
  },
  {
    num: '04',
    title: 'Constructability Review',
    subtitle: 'Site buildability analysis',
    description:
      'Review layouts and models for construction access, crane clearance, welding/NDT access, maintenance paths, and brownfield constraints.',
    pattern: 'Upload → Findings',
    to: CONSTRUCTABILITY_DASHBOARD,
    icon: HardHat,
  },
  {
    num: '05',
    title: 'Revision Impact Analyzer',
    subtitle: 'Change detection & impact',
    description:
      'Compare baseline vs updated revisions and map impact across drawings, MTOs, procurement, and construction deliverables with owners and priority.',
    pattern: 'Upload → Impact',
    to: REVISION_IMPACT_DASHBOARD,
    icon: FileDiff,
  },
  {
    num: '06',
    title: 'ECI',
    subtitle: 'Engineering Copilot Intelligence',
    description:
      'Multidisciplinary engineering assistant for Q&A, reviews, decision support, troubleshooting, and deliverable drafting — with optional document attach.',
    pattern: 'AI copilot',
    to: ECI_DASHBOARD,
    icon: MessageSquare,
  },
  {
    num: '07',
    title: 'PCI',
    subtitle: 'Project Controls Intelligence',
    description:
      'Schedule health, critical path, progress validation, EVA (SPI/CPI), forecasting, and recovery planning across engineering, procurement, and construction.',
    pattern: 'AI copilot',
    to: PCI_DASHBOARD,
    icon: Gauge,
  },
  {
    num: '08',
    title: 'PRI',
    subtitle: 'Project Risk Intelligence',
    description:
      'Top-20 risk ranking, cascade analysis, 30/60/90-day early warning, and management action plans across schedule, cost, technical, vendor, and HSE risk.',
    pattern: 'AI copilot',
    to: PRI_DASHBOARD,
    icon: ShieldAlert,
  },
];

const problems = [
  'Slow and inconsistent manual reviews',
  'Late interface and coordination issues',
  'Poor revision-impact visibility',
  'Overloaded senior expertise',
  'Fragmented project intelligence across disciplines',
];

const keyBenefits = [
  'Faster, consistent reviews across disciplines',
  'Earlier detection of interface, constructability, and change issues',
  'Procurement-ready TBE / TQ with Excel and PDF export',
  '24/7 engineering, controls, and risk copilots',
  'Stored history and audit-ready traceability',
];

const idealFor = [
  'Engineering design and QA teams',
  'Procurement and vendor evaluation',
  'Construction and site readiness',
  'Project controls and planning',
  'Risk, HSE, and leadership reviews',
  'EPC contractors, consultants, and owner-operators',
];

const industries = [
  'Oil & gas',
  'Refining',
  'LNG',
  'Petrochemical',
  'Offshore',
  'Industrial capital projects',
];

export default function Info() {
  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <section className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6 md:p-8">
        <p className="text-sm font-semibold tracking-wide uppercase text-[#0B4D99] dark:text-blue-300">
          PETROLENZ™
        </p>
        <h1 className="mt-2 text-2xl md:text-3xl font-bold text-[#0B4D99] dark:text-blue-300">
          EPC Intelligence Platform
        </h1>
        <p className="mt-4 text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          Petrolenz is an integrated intelligence platform for EPC and industrial capital projects.
          It unifies engineering, procurement, construction, project controls, and risk intelligence
          in one workspace — continuously analyzing deliverables, bid packages, revisions, and
          project data so teams can identify issues earlier, make faster decisions, and deliver with
          greater confidence.
        </p>
        <p className="mt-3 text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          Eight production modules cover upload-to-report workflows (Modules 1–5) and AI copilot
          workspaces (Modules 6–8), with OCR and document intelligence, stored history, and
          audit-ready PDF/Excel export.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-5"
          >
            <p className="text-3xl font-bold text-[#0B4D99] dark:text-blue-300">{item.value}</p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{item.label}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
        <h2 className="text-xl font-semibold text-[#0B4D99] dark:text-blue-300">What the platform does</h2>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {capabilityCards.map((card) => (
            <article
              key={card.title}
              className="rounded-xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-[#F7FAFF] dark:bg-[#1a1b31] p-4"
            >
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{card.title}</h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{card.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
        <h2 className="text-xl font-semibold text-[#0B4D99] dark:text-blue-300">Eight modules</h2>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Open any module from here, or return to the product hub to launch a workspace.
        </p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <article
                key={mod.num}
                className="flex flex-col rounded-xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-[#F7FAFF] dark:bg-[#1a1b31] p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F1FF] text-[#0B4D99] dark:bg-[#2a3f6f] dark:text-blue-200">
                    <Icon className="h-5 w-5" aria-hidden />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-[#0B4D99] dark:text-blue-300">
                        {mod.num}
                      </span>
                      <h3 className="font-semibold text-gray-900 dark:text-gray-100">{mod.title}</h3>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#0B4D99] dark:bg-[#15162a] dark:text-blue-300">
                        {mod.pattern}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-gray-500 dark:text-gray-400">{mod.subtitle}</p>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm text-gray-600 dark:text-gray-300">{mod.description}</p>
                <Link
                  to={mod.to}
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#0B4D99] hover:underline dark:text-blue-300"
                >
                  Open module
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
        <h2 className="text-xl font-semibold text-[#0B4D99] dark:text-blue-300">What it solves</h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
          {problems.map((item) => (
            <li key={item} className="text-sm text-gray-700 dark:text-gray-300">
              – {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
          Used by engineering, procurement, construction, project controls, and leadership teams on
          oil &amp; gas, refining, LNG, petrochemical, offshore, and industrial EPC programs.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {industries.map((item) => (
            <span
              key={item}
              className="rounded-full border border-[#DCEBFF] bg-[#F7FAFF] px-3 py-1 text-xs font-medium text-[#0B4D99] dark:border-[#2a2b4f] dark:bg-[#1a1b31] dark:text-blue-200"
            >
              {item}
            </span>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
        <div className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
          <h2 className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">Key benefits</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300">
            {keyBenefits.map((item) => (
              <li key={item}>– {item}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-[#DCEBFF] dark:border-[#2a2b4f] bg-white/90 dark:bg-[#15162a] p-6">
          <h2 className="text-lg font-semibold text-[#0B4D99] dark:text-blue-300">Ideal for</h2>
          <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300">
            {idealFor.map((item) => (
              <li key={item}>– {item}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
