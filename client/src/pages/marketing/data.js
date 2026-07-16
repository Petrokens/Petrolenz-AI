import {
  Anchor,
  Atom,
  BarChart3,
  Brain,
  Briefcase,
  Building2,
  CheckCircle2,
  Cloud,
  Droplets,
  Factory,
  FileSearch,
  Flame,
  FlaskConical,
  GitBranch,
  HardHat,
  Layers,
  Leaf,
  Lightbulb,
  Link2,
  Network,
  Settings2,
  Shield,
  Ship,
  Sparkles,
  TrendingUp,
  Workflow,
  Users,
  Zap,
} from 'lucide-react';
import qaAcPreview from '@/assets/qa-ac.png';
import tbeTqPreview from '@/assets/tb-tq.png';
import crossDocPreview from '@/assets/cross.png';
import revisionPreview from '@/assets/revision.png';
import constructPreview from '@/assets/construct.png';
import eciPreview from '@/assets/eci.png';
import pciPreview from '@/assets/pci.png';
import priPreview from '@/assets/pri.png';

export const MODULE_ACCENTS = {
  blue: { bar: '#2563eb', soft: 'rgba(37, 99, 235, 0.12)', icon: 'from-blue-500 to-blue-700' },
  violet: { bar: '#7c3aed', soft: 'rgba(124, 58, 237, 0.12)', icon: 'from-violet-500 to-violet-700' },
  amber: { bar: '#d97706', soft: 'rgba(217, 119, 6, 0.12)', icon: 'from-amber-500 to-amber-700' },
  emerald: { bar: '#059669', soft: 'rgba(5, 150, 105, 0.12)', icon: 'from-emerald-500 to-emerald-700' },
  slate: { bar: '#475569', soft: 'rgba(71, 85, 105, 0.12)', icon: 'from-slate-500 to-slate-700' },
  rose: { bar: '#e11d48', soft: 'rgba(225, 29, 72, 0.12)', icon: 'from-rose-500 to-rose-700' },
  cyan: { bar: '#0891b2', soft: 'rgba(8, 145, 178, 0.12)', icon: 'from-cyan-500 to-cyan-700' },
  indigo: { bar: '#4f46e5', soft: 'rgba(79, 70, 229, 0.12)', icon: 'from-indigo-500 to-indigo-700' },
};

export const intelligenceModules = [
  {
    icon: FileSearch,
    num: '01',
    title: 'Deliverable Quality Intelligence (DQI)',
    description:
      'Validates technical completeness and standards compliance before issue.',
    featured: true,
    moduleKind: 'QA / QC',
    accent: 'blue',
    tags: ['Quality assurance', 'Standards compliance', 'QA/QC'],
    highlights: [
      'Technical completeness validation before issue',
      'Standards and discipline-aware compliance checks',
      'Report-ready QA/QC scoring and outputs',
    ],
    portfolioCoverage: 'Engineering · Procurement · Construction',
    exploreTo: '/login',
    previewImage: qaAcPreview,
    previewAlt: 'Process Document QA/QC workspace — upload, processing console, and report flow',
  },
  {
    icon: BarChart3,
    num: '02',
    title: 'Technical Evaluation Intelligence (TEI)',
    description:
      'Accelerates procurement evaluations and vendor selection via intelligent compliance assessment.',
    featured: true,
    moduleKind: 'TBE / TQ',
    accent: 'emerald',
    tags: ['TBE', 'Technical queries', 'Bid evaluation'],
    highlights: [
      'Automated technical bid evaluation (TBE)',
      'Deviation identification and compliance assessment',
      'Vendor comparison and decision-ready summaries',
    ],
    portfolioCoverage: 'Procurement · Bid packages · Vendor intelligence',
    exploreTo: '/login',
    previewImage: tbeTqPreview,
    previewAlt: 'TBE / TQ workspace — bid package upload, workflow steps, and evaluation log',
    previewFirst: true,
  },
  {
    icon: Layers,
    num: '03',
    title: 'Cross Document Intelligence (CDI)',
    description: 'Ensures consistency and eliminates hidden multidisciplinary conflicts.',
    accent: 'violet',
    moduleKind: 'CDI',
    tags: ['Consistency', 'Multidisciplinary'],
    highlights: [
      'Cross-discipline consistency checks across document sets',
      'Hidden conflict detection before issue or procurement',
      'Traceable findings aligned to project standards',
    ],
    portfolioCoverage: 'Engineering · Multidisciplinary · Document control',
    exploreTo: '/login',
    previewImage: crossDocPreview,
    previewAlt: 'Cross-Document Intelligence — upload, scan pipeline, and coordination workspace',
  },
  {
    icon: HardHat,
    num: '04',
    title: 'Construction Review Intelligence (CRI)',
    description: 'Identifies constructability concerns before construction begins.',
    accent: 'slate',
    moduleKind: 'CRI',
    tags: ['Constructability', 'Site readiness'],
    highlights: [
      'Constructability review before site mobilization',
      'Execution readiness checks on work packages',
      'Field-risk reduction through early issue surfacing',
    ],
    portfolioCoverage: 'Construction · Constructability · Site readiness',
    exploreTo: '/login',
    previewImage: constructPreview,
    previewAlt: 'Constructability Review — upload package, check modules, and scan pipeline',
  },
  {
    icon: GitBranch,
    num: '05',
    title: 'Revision Impact Intelligence (RII)',
    description: 'Maps downstream implications of design changes before implementation.',
    accent: 'amber',
    moduleKind: 'RII',
    tags: ['Change control', 'Impact analysis'],
    highlights: [
      'Downstream impact mapping for design revisions',
      'Dependency visibility across disciplines and packages',
      'Change-ready summaries for review and approval',
    ],
    portfolioCoverage: 'Design change · Dependencies · Coordination',
    exploreTo: '/login',
    previewImage: revisionPreview,
    previewAlt: 'Revision Impact Analyzer — baseline vs updated comparison and impact workflow',
    previewFirst: true,
  },
  {
    icon: Lightbulb,
    num: '06',
    title: 'Engineering Decision Intelligence (EDI)',
    description: 'Provides on-demand technical guidance and decision support.',
    accent: 'indigo',
    moduleKind: 'EDI',
    tags: ['Decision support', 'Knowledge retention'],
    highlights: [
      'On-demand engineering guidance at point of need',
      'Decision support grounded in project context',
      'Organizational knowledge capture and reuse',
    ],
    portfolioCoverage: 'Decision support · Knowledge · Technical guidance',
    exploreTo: '/login',
    previewImage: eciPreview,
    previewAlt: 'Engineering Copilot Intelligence — module dashboard and copilot workspace',
    previewFirst: true,
  },
  {
    icon: TrendingUp,
    num: '07',
    title: 'Project Controls Intelligence (PCI)',
    description: 'Converts performance data into predictive forecasting and actionable insights.',
    accent: 'cyan',
    moduleKind: 'PCI',
    tags: ['Forecasting', 'Earned value', 'Schedule analysis'],
    highlights: [
      'Predictive forecasting from live performance data',
      'Earned value and schedule intelligence in one view',
      'Actionable insights for controls and program leads',
    ],
    portfolioCoverage: 'Controls · Forecasting · Performance analytics',
    exploreTo: '/login',
    previewImage: pciPreview,
    previewAlt: 'Project Controls Intelligence — module dashboard and controls workspace',
  },
  {
    icon: Shield,
    num: '08',
    title: 'Project Risk Intelligence (PRI)',
    description: 'Predicts project threats early for proactive risk visibility.',
    accent: 'rose',
    moduleKind: 'PRI',
    tags: ['Risk prediction', 'Early warnings'],
    highlights: [
      'Early threat detection across project dimensions',
      'Proactive risk visibility for leadership and teams',
      'Signal-based alerts tied to delivery performance',
    ],
    portfolioCoverage: 'Risk · Schedule · Cost · Technical exposure',
    exploreTo: '/login',
    previewImage: priPreview,
    previewAlt: 'Project Risk Intelligence — risk capabilities, analysis modes, and workspace',
    previewFirst: true,
  },
];

export const MODULE_CAPABILITY_PILLS = [
  { icon: FileSearch, label: 'Validation' },
  { icon: Layers, label: 'Consistency' },
  { icon: GitBranch, label: 'Impact' },
  { icon: BarChart3, label: 'Evaluation' },
];

export const ecosystemDomains = [
  {
    title: 'Engineering Intelligence',
    icon: Settings2,
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
    blurb: 'Deliverable quality, standards compliance, technical validation, and multidisciplinary coordination.',
    items: ['Deliverable quality', 'Standards compliance', 'Technical validation', 'Multidisciplinary coordination'],
  },
  {
    title: 'Procurement Intelligence',
    icon: Briefcase,
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.12)',
    blurb: 'Technical bid evaluation, vendor compliance, deviation analysis, and risk assessment.',
    items: ['Technical bid evaluation', 'Vendor compliance', 'Deviation analysis', 'Risk assessment'],
  },
  {
    title: 'Construction Intelligence',
    icon: HardHat,
    accent: '#ea580c',
    accentSoft: 'rgba(234, 88, 12, 0.12)',
    blurb: 'Constructability reviews, execution readiness, work pack validation, and field risk reduction.',
    items: ['Constructability reviews', 'Execution readiness', 'Work pack validation', 'Field risk reduction'],
  },
  {
    title: 'Project Intelligence',
    icon: Workflow,
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.12)',
    blurb: 'Project controls, schedule analysis, progress monitoring, forecasting, and risk prediction.',
    items: ['Project controls', 'Schedule analysis', 'Progress monitoring', 'Forecasting & risk prediction'],
  },
  {
    title: 'Decision Intelligence',
    icon: Brain,
    accent: '#4f46e5',
    accentSoft: 'rgba(79, 70, 229, 0.12)',
    blurb: 'Engineering guidance, technical recommendations, lessons learned, and knowledge retention.',
    items: ['Engineering guidance', 'Technical recommendations', 'Lessons learned', 'Knowledge retention'],
  },
];

export const PROJECT_CHALLENGES = [
  'Manual, multi-disciplinary engineering reviews.',
  'Hidden design inconsistencies across documentation.',
  'Downstream impacts of design changes are hard to identify.',
  'Procurement evaluations require heavy specialist effort.',
  'Construction issues could have been identified earlier.',
  'Risks recognized only after impacting performance.',
  'Valuable knowledge remains locked with individual experts.',
];

export const INDUSTRIES_DETAILED = [
  {
    title: 'Oil & Gas',
    scope: 'Upstream, processing, pipelines, brownfield.',
    benefits: ['Improved quality', 'Enhanced consistency', 'Reduced risk'],
    icon: Flame,
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.12)',
  },
  {
    title: 'LNG',
    scope: 'Liquefaction, regasification, storage, marine loading.',
    benefits: ['Improved governance', 'Enhanced vendor evaluation', 'Better revision management'],
    icon: Droplets,
    accent: '#0891b2',
    accentSoft: 'rgba(8, 145, 178, 0.12)',
  },
  {
    title: 'Refineries',
    scope: 'Grassroots, expansions, revamps, turnarounds.',
    benefits: ['Improved compliance', 'Reduced rework', 'Enhanced constructability'],
    icon: Factory,
    accent: '#ea580c',
    accentSoft: 'rgba(234, 88, 12, 0.12)',
  },
  {
    title: 'Petrochemical',
    scope: 'Ethylene, polymer, chemical processing.',
    benefits: ['Accelerated procurement', 'Improved schedule management', 'Reduced field rework'],
    icon: FlaskConical,
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.12)',
  },
  {
    title: 'Offshore',
    scope: 'Fixed platforms, FPSOs, subsea, topside modifications.',
    benefits: ['Enhanced assurance', 'Improved change management', 'Better risk visibility'],
    icon: Anchor,
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.12)',
  },
  {
    title: 'Power & Energy',
    scope: 'Thermal, nuclear support, grid expansion, renewables.',
    benefits: ['Improved productivity', 'Enhanced schedule control', 'Reduced risks'],
    icon: Zap,
    accent: '#eab308',
    accentSoft: 'rgba(234, 179, 8, 0.12)',
  },
  {
    title: 'Marine & Shipbuilding',
    scope: 'Shipbuilding, offshore support vessels, port infrastructure.',
    benefits: ['Improved coordination', 'Reduced design conflicts', 'Accelerated reviews'],
    icon: Ship,
    accent: '#0b4d99',
    accentSoft: 'rgba(11, 77, 153, 0.12)',
  },
  {
    title: 'Hydrogen',
    scope: 'Green/blue hydrogen, electrolyzers, storage, export terminals.',
    benefits: ['Improved governance', 'Enhanced assurance', 'Accelerated development'],
    icon: Atom,
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.12)',
  },
  {
    title: 'Carbon Capture (CCUS)',
    scope: 'Capture facilities, compression, pipeline networks, storage.',
    benefits: ['Improved coordination', 'Reduced uncertainty', 'Enhanced risk visibility'],
    icon: Leaf,
    accent: '#16a34a',
    accentSoft: 'rgba(22, 163, 74, 0.12)',
  },
  {
    title: 'Industrial Infrastructure',
    scope: 'Manufacturing, process plants, utilities, mining.',
    benefits: ['Improved execution', 'Reduced engineering effort', 'Enhanced readiness'],
    icon: Building2,
    accent: '#475569',
    accentSoft: 'rgba(71, 85, 105, 0.12)',
  },
];

export const INDUSTRIES_SERVED = INDUSTRIES_DETAILED.map((industry) => industry.title);

/** Home page industry chips — matches marketing copy */
export const HOME_INDUSTRIES = [
  'Oil & Gas',
  'LNG',
  'Refinery',
  'Petrochemical',
  'Offshore Facilities',
  'Energy & Power',
  'Marine & Shipbuilding',
  'Hydrogen Projects',
  'Carbon Capture & Storage',
  'Renewable Energy',
  'Industrial Infrastructure',
];

export const CAPABILITY_BADGES = [
  { icon: Shield, label: 'Secure', description: 'Role-based access & audit trails' },
  { icon: Cloud, label: 'Cloud-ready', description: 'Deploy on your infrastructure' },
  { icon: Sparkles, label: 'AI-assisted', description: 'Copilots across workflows' },
];

export const WORKSPACE_HIGHLIGHTS = [
  {
    kind: 'QA / QC',
    title: 'Deliverable quality workspace',
    image: qaAcPreview,
    exploreTo: '/login',
  },
  {
    kind: 'TBE / TQ',
    title: 'Technical bid evaluation desk',
    image: tbeTqPreview,
    exploreTo: '/login',
  },
];

export const WHY_PILLARS = [
  {
    icon: Settings2,
    title: 'Engineering-centric',
    description: 'Built around real-world engineering workflows, multidisciplinary coordination, and construction challenges.',
  },
  {
    icon: Briefcase,
    title: 'Industry expertise',
    description: 'Reflects decades of experience delivering complex capital projects with Petrolenz Product.',
  },
  {
    icon: BarChart3,
    title: 'Measurable outcomes',
    description: 'Designed to improve quality, productivity, visibility, and decision confidence.',
  },
];

export const WHY_BUSINESS_BENEFITS = [
  {
    icon: FileSearch,
    title: 'Engineering Quality',
    description: 'Improved accuracy, reduced design errors, and better technical compliance.',
    metric: '40–70% reduction in review effort',
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.10)',
  },
  {
    icon: HardHat,
    title: 'Reduced Rework',
    description: 'Identifies issues before they impact procurement, fabrication, or construction.',
    metric: '20–40% reduction in construction rework',
    accent: '#e11d48',
    accentSoft: 'rgba(225, 29, 72, 0.10)',
  },
  {
    icon: TrendingUp,
    title: 'Project Predictability',
    description: 'Proactive visibility into emerging risks and schedule threats.',
    metric: 'Significant improvement in schedule predictability',
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.10)',
  },
  {
    icon: Zap,
    title: 'Faster Execution',
    description: 'Reduces non-value-added activities and improves access to project intelligence.',
    metric: '20–50% increase in engineering productivity',
    accent: '#0891b2',
    accentSoft: 'rgba(8, 145, 178, 0.10)',
  },
  {
    icon: BarChart3,
    title: 'Better Procurement',
    description: 'Improves efficiency and consistency of technical bid evaluations.',
    metric: '50–80% reduction in technical evaluation effort',
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.10)',
  },
  {
    icon: Users,
    title: 'Multidisciplinary Coordination',
    description: 'Ensures engineering information remains aligned across the lifecycle.',
    metric: '60–80% reduction in coordination effort',
    accent: '#4f46e5',
    accentSoft: 'rgba(79, 70, 229, 0.10)',
  },
  {
    icon: GitBranch,
    title: 'Stronger Change Management',
    description: 'Provides visibility into revision dependencies before implementation.',
    metric: '50–75% reduction in revision coordination effort',
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.10)',
  },
  {
    icon: Shield,
    title: 'Construction Readiness',
    description: 'Identifies constructability concerns before they reach the site.',
    accent: '#475569',
    accentSoft: 'rgba(71, 85, 105, 0.10)',
  },
  {
    icon: Brain,
    title: 'Knowledge Retention',
    description: 'Captures and leverages organizational knowledge across future projects.',
    accent: '#6366f1',
    accentSoft: 'rgba(99, 102, 241, 0.10)',
  },
  {
    icon: Sparkles,
    title: 'Executive Visibility',
    description: 'Provides an intelligence-driven view of project health for informed decision-making.',
    accent: '#0b4d99',
    accentSoft: 'rgba(11, 77, 153, 0.10)',
  },
];

export const WHY_ROI_VALUES = [
  'Lower execution costs',
  'Faster delivery',
  'Improved resource utilization',
  'Enhanced governance',
  'Stronger operational readiness',
];

export const platformCapabilities = [
  { label: 'Engineering knowledge engine', icon: Network },
  { label: 'Document intelligence framework', icon: Layers },
  { label: 'Project analytics & delay prediction', icon: Sparkles },
  { label: 'Traceability and knowledge retention', icon: Link2 },
  { label: 'Enterprise integration (DMS, ERP, controls)', icon: Workflow },
  { label: 'Scalable multi-project architecture', icon: Settings2 },
  { label: 'Cloud, private cloud, hybrid, or on-premise', icon: Cloud },
  { label: 'Role-based access, audit trails & governance', icon: Shield },
];

export const stats = [
  {
    value: '40–70%',
    label: 'Less engineering review effort',
    description: 'Reduction in manual, multi-disciplinary engineering review effort.',
    icon: FileSearch,
  },
  {
    value: '50–80%',
    label: 'Faster technical evaluation',
    description: 'Reduction in technical bid evaluation and vendor selection effort.',
    icon: BarChart3,
  },
  {
    value: '20–40%',
    label: 'Less construction rework',
    description: 'Constructability concerns identified before they reach the site.',
    icon: HardHat,
  },
  {
    value: '20–50%',
    label: 'Engineering productivity gains',
    description: 'Improvement in productivity, visibility, and decision confidence.',
    icon: TrendingUp,
  },
];

export const PLATFORM_IMPACT_METRICS = [
  {
    value: '40–70%',
    label: 'Reduction in Engineering Review Effort',
    icon: FileSearch,
    accent: '#2563eb',
    accentSoft: 'rgba(37, 99, 235, 0.10)',
  },
  {
    value: '50–80%',
    label: 'Reduction in Technical Evaluation Effort',
    icon: BarChart3,
    accent: '#059669',
    accentSoft: 'rgba(5, 150, 105, 0.10)',
  },
  {
    value: '60–80%',
    label: 'Reduction in Engineering Coordination Activities',
    icon: Users,
    accent: '#7c3aed',
    accentSoft: 'rgba(124, 58, 237, 0.10)',
  },
  {
    value: '50–75%',
    label: 'Reduction in Revision Management Effort',
    icon: GitBranch,
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.10)',
  },
  {
    value: '20–40%',
    label: 'Reduction in Construction Rework',
    icon: HardHat,
    accent: '#e11d48',
    accentSoft: 'rgba(225, 29, 72, 0.10)',
  },
  {
    value: '20–50%',
    label: 'Improvement in Engineering Productivity',
    icon: TrendingUp,
    accent: '#0891b2',
    accentSoft: 'rgba(8, 145, 178, 0.10)',
  },
];

/** Center column lifecycle stepper — matches marketing reference */
export const PLATFORM_SHOWCASE_STEPS = [
  {
    name: 'Concept',
    blurb: 'Scope, basis of design & early assurance.',
    icon: Lightbulb,
    badge: 'bg-amber-100 text-amber-700',
  },
  {
    name: 'Design',
    blurb: 'Multidisciplinary deliverables & reviews.',
    icon: Layers,
    badge: 'bg-sky-100 text-[#1d4ed8]',
  },
  {
    name: 'Procurement',
    blurb: 'Technical evaluation & vendor clarity.',
    icon: Briefcase,
    badge: 'bg-emerald-100 text-emerald-700',
  },
  {
    name: 'Construction',
    blurb: 'Constructability & execution readiness.',
    icon: HardHat,
    badge: 'bg-amber-200 text-amber-900',
  },
  {
    name: 'Operations',
    blurb: 'Asset intelligence & performance.',
    icon: Settings2,
    badge: 'bg-blue-100 text-blue-700',
  },
];

/** Bottom white bar — value props */
export const PLATFORM_BENEFIT_BAR = [
  {
    icon: CheckCircle2,
    title: 'Improve quality',
    description: 'Consistent validation across calculations, drawings, and reports.',
  },
  {
    icon: Users,
    title: 'Enhance collaboration',
    description: 'One hub for multidisciplinary context and transparent decisions.',
  },
  {
    icon: Sparkles,
    title: 'Accelerate delivery',
    description: 'AI-assisted reviews and traceable knowledge where teams work.',
  },
  {
    icon: Shield,
    title: 'Reduce technical risk',
    description: 'Standards-aware guidance with explicit gaps when data is missing.',
  },
];