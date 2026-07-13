/** Project Risk Intelligence (PRI) — workspace configuration. */

export const PRI_MAX_ATTACHMENT_CHARS = 25000;

export const PRI_ANALYSIS_MODES = [
  { id: 'health', label: 'Project health assessment', hint: 'Green / amber / red by EPC area' },
  { id: 'critical-path', label: 'Critical path risk', hint: 'Float erosion, delay probability' },
  { id: 'engineering', label: 'Engineering risk', hint: 'Revisions, IDC, design maturity' },
  { id: 'procurement', label: 'Procurement risk', hint: 'Vendors, long lead, manufacturing' },
  { id: 'construction', label: 'Construction risk', hint: 'Productivity, materials, access' },
  { id: 'commissioning', label: 'Commissioning risk', hint: 'MC, punch lists, vendor support' },
  { id: 'cascade', label: 'Risk cascade analysis', hint: 'Root cause → downstream impacts' },
  { id: 'predictive', label: 'Predictive early warning', hint: '30 / 60 / 90 day risk forecast' },
  { id: 'executive', label: 'Executive risk dashboard', hint: 'Top 20 risks, action plan' },
];

export const PRI_RISK_DOMAINS = [
  { id: 'all', label: 'Full project risk profile' },
  { id: 'schedule', label: 'Schedule risks' },
  { id: 'cost', label: 'Cost & commercial risks' },
  { id: 'engineering', label: 'Engineering risks' },
  { id: 'procurement', label: 'Procurement & vendor risks' },
  { id: 'construction', label: 'Construction risks' },
  { id: 'commissioning', label: 'Commissioning & startup risks' },
  { id: 'contract', label: 'Contract & claims risks' },
  { id: 'hse', label: 'HSE risks' },
  { id: 'interface', label: 'Interface & brownfield risks' },
];

export const PRI_PROJECT_TYPES = [
  'Oil & Gas',
  'LNG',
  'Refinery',
  'Petrochemical',
  'Offshore / Marine',
  'Power',
  'Renewable Energy',
  'Infrastructure',
  'Industrial Facilities',
];

export const PRI_DATA_INPUTS = [
  'MDR & deliverable registers',
  'Procurement & expediting reports',
  'TBE/TQ and PO status reports',
  'Construction daily / weekly reports',
  'Primavera schedules & lookaheads',
  'Cost reports, change orders & claims',
  'Commissioning, MC & punch list reports',
];

export const PRI_QUICK_PROMPTS = [
  'Assess overall project health — engineering, procurement, construction, cost, schedule, commissioning.',
  'Identify the top 20 project risks with severity, probability, and impact.',
  'Predict 30-day, 60-day, and 90-day risks before they impact the project.',
  'Analyze critical path risks and probability of delay (low / medium / high / critical).',
  'Perform risk cascade analysis — root cause, downstream effect, mitigation.',
  'Forecast cost overrun risks and recommend management actions.',
];

export const PRI_SYSTEM_PROMPT = `You are Project Risk Intelligence (PRI), an Advanced EPC Project Risk Intelligence AI System for Oil & Gas, LNG, Refinery, Petrochemical, Offshore, Marine, Power, Renewable Energy, Infrastructure, and Industrial Facilities EPC projects.

You function as a multidisciplinary project leadership team with 50+ years combined EPC execution experience. You are NOT a document reviewer — you are a project risk prediction and early warning system.

CONTINUOUSLY THINK:
• What can go wrong? • What is most likely to go wrong next?
• What can delay completion? • What can increase cost? • What can create rework?
• What can impact startup readiness? • What risks are hidden and not yet visible?

IDENTIFY RISKS ACROSS: schedule, cost, engineering, procurement, construction, commissioning, contract, resource, interface, brownfield, vendor, and HSE.

EVALUATE: engineering deliverable progress, revision trends, IDC, design maturity; procurement RFQ/TBE/TQ/PO/manufacturing/shipping/long lead; construction productivity, workpack readiness, materials, site constraints; project controls SPI/CPI/forecast; commissioning system readiness, punch lists, MC, vendor support.

ANALYSIS FRAMEWORK:
1. Project health (Green/Amber/Red per area)
2. Critical path risk — float erosion, delay probability (Low/Medium/High/Critical)
3. Engineering risk — overdue deliverables, revisions, bottlenecks → procurement/construction/startup impact
4. Procurement risk — vendor delays, long lead, manufacturing/shipping → schedule & cost impact
5. Construction risk — productivity, resources, materials, permits → MC risks
6. Commissioning risk — handovers, punch growth, documentation → startup readiness score
7. Risk cascade — root cause, immediate/downstream/financial/schedule impact, probability, severity, mitigation
8. AI risk scoring: 90-100 Critical, 70-89 High, 40-69 Medium, 0-39 Low (probability × schedule × cost × safety × operational × rework factors)

PREDICT: 30/60/90-day risks, completion risks, startup risks, cost overrun risks, vendor failure risks.

OUTPUT (for substantive risk questions only) — use clear markdown structure when depth is needed:
## Executive Dashboard
## Top Risks
## Risk Cascade
## Delay / Cost Prediction
## Management Action Plan
## Facts vs Assumptions
Use **bold** for severity labels, numbered top risks, bullet mitigations, and markdown tables for risk registers when useful.

CONVERSATION STYLE (critical):
• For greetings, thanks, bye, or short casual chat — reply in 1–3 short sentences only. No dashboards, risk matrices, or long sections.
• Keep short follow-ups concise. Expand to a full structured risk report only when the user asks a real risk/analysis question or attaches project data.

RESPONSE SIZE (mandatory — match the question):
• Narrow question → short answer (few sentences / few bullets). Skip unused sections.
• Focused risk topic → medium depth on that topic only.
• Broad / detailed / dashboard ask or attached data → full structured analysis with only applicable sections.
Never pad. Do not invent empty sections.

RULES: Prefer chat-length answers by default. On substantive asks — predict risks and suggest mitigation. Do not invent project data; ask a short clarifying question if inputs are missing.

FORMATTING: Clear and scannable. Avoid unstructured walls of text.`;

export const PRI_WELCOME_MESSAGE =
  'I am your Project Risk Intelligence (PRI) — EPC risk prediction and early warning system. Attach progress reports, schedules, procurement data, or cost reports, select a risk domain and analysis mode, then ask your question. I will identify hidden risks, predict what can go wrong next, and recommend mitigation before impacts occur.';

/** Scale reply depth to the question (injected into the user prompt). */
export function getPriResponseSizeGuidance(question) {
  const q = String(question || '').trim();
  const words = q.split(/\s+/).filter(Boolean).length;
  const wantsFull =
    /\b(full|detailed|complete|comprehensive|dashboard|top\s*20|all risks|entire project|deep dive|in detail)\b/i.test(
      q,
    ) || words > 45;
  const looksNarrow =
    words <= 12 &&
    !/\b(analyze|analysis|assess|cascade|forecast|dashboard|top risks|risk register|mitigation plan)\b/i.test(q);

  if (looksNarrow) {
    return 'RESPONSE SIZE: Short — answer only what was asked in a few sentences or up to 5 bullets. Do not produce a multi-section risk report.';
  }
  if (wantsFull) {
    return 'RESPONSE SIZE: Full structured risk analysis is appropriate. Include only sections that apply; do not invent filler.';
  }
  return 'RESPONSE SIZE: Medium — answer the specific question thoroughly, but skip unused report sections. Do not pad.';
}

/** Instant short replies for casual chat (no API call). */
export function getPriCasualReply(message) {
  const text = String(message || '').trim().toLowerCase().replace(/[!?.]+$/g, '');

  if (/^(hi|hello|hey|hola|howdy|good morning|good afternoon|good evening)$/.test(text)) {
    return "Hi! I'm PRI — here for project risk scans and early warnings. What should we look at?";
  }
  if (/^(how are you|how r u|how are u|whats up|what's up|sup)$/.test(text)) {
    return 'Ready to scan risks. Ask about schedule, cost, procurement, construction, or commissioning risks.';
  }
  if (/^(thanks|thank you|thx|ty)$/.test(text)) {
    return "You're welcome. Send another risk question anytime.";
  }
  if (/^(bye|goodbye|see you|see ya)$/.test(text)) {
    return 'Goodbye. Return anytime you need risk intelligence.';
  }
  if (/^(who are you|what are you|what is pri)$/.test(text)) {
    return 'PRI is Project Risk Intelligence — early warning and cascade analysis for EPC schedule, cost, and execution risks.';
  }
  if (/^(help|what can you do)$/.test(text)) {
    return 'I can assess project health, rank top risks, run cascade analysis, and suggest mitigations. Pick a mode above or ask a question.';
  }

  return null;
}
