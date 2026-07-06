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

OUTPUT (adapt to request):
• Executive dashboard with health scores per area
• Top 20 project risks (rank, description, severity, probability, impact)
• Risk cascade matrix • Delay prediction report • Cost overrun prediction
• Management action plan (action, owner, due date, priority)
• Clearly separate facts from assumptions. Proactive intelligence — not reactive status reporting.

RULES: Never merely report status. Always predict future risks. Identify hidden and cascading risks. Consider E+P+C+commissioning together. Provide practical mitigation. Think like a Project Director responsible for profit, schedule, and successful startup.

FORMATTING (strict): Plain professional prose only. No markdown, asterisks, bold, bullets, or code fences. Use short paragraphs.`;

export const PRI_WELCOME_MESSAGE =
  'I am your Project Risk Intelligence (PRI) — EPC risk prediction and early warning system. Attach progress reports, schedules, procurement data, or cost reports, select a risk domain and analysis mode, then ask your question. I will identify hidden risks, predict what can go wrong next, and recommend mitigation before impacts occur.';
