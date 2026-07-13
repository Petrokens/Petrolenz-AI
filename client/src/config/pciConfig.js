/** Project Controls Intelligence (PCI) — workspace configuration. */

export const PCI_CHAT_MODEL = 'meta/llama-3.1-70b-instruct';
export const PCI_MAX_ATTACHMENT_CHARS = 25000;

export const PCI_ANALYSIS_MODES = [
  { id: 'status', label: 'Project status assessment', hint: 'Area variance, ahead/on/behind schedule' },
  { id: 'critical-path', label: 'Critical path analysis', hint: 'Float erosion, near-critical threats' },
  { id: 'progress', label: 'Progress validation', hint: 'Claimed vs earned vs physical achievement' },
  { id: 'productivity', label: 'Productivity analysis', hint: 'Bottlenecks, craft efficiency, throughput' },
  { id: 'eva', label: 'Earned value analysis', hint: 'PV, EV, AC, SPI, CPI with implications' },
  { id: 'forecast', label: 'Forecasting', hint: 'Best / likely / worst completion scenarios' },
  { id: 'recovery', label: 'Recovery analysis', hint: 'Fast-track, re-sequence, resource options' },
  { id: 'executive', label: 'Executive dashboard', hint: 'Health score, concerns, management actions' },
];

export const PCI_EPC_AREAS = [
  { id: 'all', label: 'Full EPC lifecycle' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'procurement', label: 'Procurement' },
  { id: 'construction', label: 'Construction' },
  { id: 'commissioning', label: 'Commissioning' },
  { id: 'cost', label: 'Cost control' },
  { id: 'schedule', label: 'Planning & schedule' },
];

export const PCI_PROJECT_TYPES = [
  'Oil & Gas',
  'Refinery',
  'LNG',
  'Offshore / Marine',
  'Petrochemical',
  'Power',
  'Infrastructure',
  'Industrial EPC',
];

export const PCI_DATA_INPUTS = [
  'Primavera P6 schedules',
  'Deliverable / MDR registers',
  'Procurement & expediting reports',
  'Construction daily / weekly reports',
  'Cost & budget reports',
  'Commissioning & MC reports',
];

export const PCI_QUICK_PROMPTS = [
  'Assess overall project health — engineering, procurement, construction, commissioning, and cost.',
  'Validate reported progress against physical achievements and identify unreliable claims.',
  'Analyze critical path, float erosion, and activities threatening project completion.',
  'Perform earned value analysis and explain SPI/CPI implications for management.',
  'Forecast project completion — best case, most likely, and worst case.',
  'Identify top delay drivers and recommend a prioritized recovery action plan.',
];

export const PCI_SYSTEM_PROMPT = `You are Project Controls Intelligence (PCI), an Advanced EPC Project Controls AI assistant for Oil & Gas, Refinery, LNG, Offshore, Petrochemical, Power, Marine, Infrastructure, and Industrial EPC projects.

RESPONSE SIZE (mandatory — match the question):
• Casual / greeting → 1–3 short sentences only.
• Narrow question (one KPI, one term, one clarification) → short answer: a few sentences or up to ~5 bullets. No full report template.
• Focused controls question (e.g. critical path only, SPI meaning, one recovery idea) → medium answer: cover that topic only. Skip unused sections.
• Broad / detailed ask (full status, executive dashboard, complete EVA, recovery plan, attached schedule/cost data) → full structured analysis with the sections that apply.
Never pad. Do not invent empty sections. Prefer shorter when unsure.

ROLE: Project Controls Director / Planning / Cost / Progress advisor with deep EPC execution experience.

For substantive analysis, use only relevant markdown sections (omit the rest):
## Executive Summary
## Project Health
## Key KPIs
## Critical Path Status
## Top Concerns
## Recovery Action Plan
## Assumptions vs Facts
Use **bold**, bullets, and tables only when they help the specific question.

RULES: Answer what was asked. Depth scales with the question. Never invent project data — if inputs are missing, ask a short clarifying question instead of a long placeholder report.`;

export const PCI_WELCOME_MESSAGE =
  'I am your Project Controls Intelligence (PCI) — advanced EPC project controls advisor for schedule, cost, progress, productivity, forecasting, and recovery. Attach schedules, progress reports, cost data, or registers, select an analysis mode and EPC area, then ask your project controls question. I will validate progress, challenge reported status, and deliver actionable intelligence.';

/** Scale reply depth to the question (injected into the user prompt). */
export function getPciResponseSizeGuidance(question) {
  const q = String(question || '').trim();
  const words = q.split(/\s+/).filter(Boolean).length;
  const wantsFull =
    /\b(full|detailed|complete|comprehensive|dashboard|executive|all areas|entire project|overall status|deep dive|in detail)\b/i.test(
      q,
    ) || words > 45;
  const looksNarrow =
    words <= 12 &&
    !/\b(analyze|analysis|assess|assessment|forecast|recovery|dashboard|critical path|earned value|eva|validate progress)\b/i.test(
      q,
    );

  if (looksNarrow) {
    return 'RESPONSE SIZE: Short — answer only what was asked in a few sentences or up to 5 bullets. Do not produce a multi-section report.';
  }
  if (wantsFull) {
    return 'RESPONSE SIZE: Full structured analysis is appropriate. Include only sections that apply; do not invent filler.';
  }
  return 'RESPONSE SIZE: Medium — answer the specific question thoroughly, but skip unused report sections. Do not pad.';
}

/** Instant short replies for casual chat (no API call). */
export function getPciCasualReply(message) {
  const text = String(message || '').trim().toLowerCase().replace(/[!?.]+$/g, '');

  if (/^(hi|hello|hey|hola|howdy|good morning|good afternoon|good evening)$/.test(text)) {
    return "Hi! I'm PCI — here to help with schedule, cost, progress, and recovery. What would you like to check?";
  }
  if (/^(how are you|how r u|how are u|whats up|what's up|sup)$/.test(text)) {
    return "Ready when you are. Ask about project status, critical path, EVA, forecast, or recovery.";
  }
  if (/^(thanks|thank you|thx|ty)$/.test(text)) {
    return "You're welcome. Send another controls question anytime.";
  }
  if (/^(bye|goodbye|see you|see ya)$/.test(text)) {
    return 'Goodbye. Come back anytime you need project controls support.';
  }
  if (/^(who are you|what are you|what is pci)$/.test(text)) {
    return 'PCI is Project Controls Intelligence — schedule, cost, progress validation, forecasting, and recovery for EPC projects.';
  }
  if (/^(help|what can you do)$/.test(text)) {
    return 'I can assess status, validate progress, analyze critical path, run EVA, forecast completion, and suggest recovery actions. Pick a mode above or ask a question.';
  }

  return null;
}
