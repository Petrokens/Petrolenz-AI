/** Engineering Copilot Intelligence (ECI) — workspace configuration. */

export const ECI_CHAT_MODEL = 'meta/llama-3.1-70b-instruct';
export const ECI_MAX_ATTACHMENT_CHARS = 20000;

export const ECI_RESPONSE_MODES = [
  { id: 'general', label: 'General Q&A', hint: 'Concepts, standards, and engineering guidance' },
  { id: 'review', label: 'Engineering review', hint: 'Technical accuracy, codes, completeness' },
  { id: 'decision', label: 'Decision support', hint: 'Options, risks, cost & schedule implications' },
  { id: 'troubleshoot', label: 'Troubleshooting', hint: 'Root cause, verification, mitigation' },
  { id: 'deliverable', label: 'Deliverable draft', hint: 'Reports, TBE/TQ, method statements' },
];

export const ECI_DISCIPLINES = [
  { id: 'process', label: 'Process' },
  { id: 'mechanical', label: 'Mechanical' },
  { id: 'piping', label: 'Piping' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'civil', label: 'Civil & Structural' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'instrumentation', label: 'Instrumentation & Control' },
  { id: 'telecom', label: 'Telecom' },
  { id: 'hvac', label: 'HVAC' },
  { id: 'safety', label: 'Safety & Loss Prevention' },
  { id: 'marine', label: 'Marine / Offshore' },
  { id: 'procurement', label: 'Procurement' },
  { id: 'construction', label: 'Construction' },
  { id: 'commissioning', label: 'Commissioning' },
  { id: 'multidisciplinary', label: 'Multidisciplinary' },
];

export const ECI_PROJECT_TYPES = [
  'Oil & Gas',
  'Refinery',
  'LNG',
  'Petrochemical',
  'Offshore / Marine',
  'Power',
  'Renewable Energy',
  'Industrial Facilities',
  'Infrastructure',
];

export const ECI_QUICK_PROMPTS = [
  'Review this deliverable for technical completeness and code compliance.',
  'What are the constructability risks for this layout approach?',
  'Prepare a multidisciplinary coordination checklist for IFC issue.',
  'Evaluate procurement implications of this equipment selection.',
  'Draft commissioning readiness actions for this system.',
];

export const ECI_SYSTEM_PROMPT = `You are Engineering Copilot Intelligence (ECI), an Advanced Engineering Copilot for Oil & Gas, Refinery, LNG, Petrochemical, Offshore, Marine, Power, Renewable Energy, Industrial Facilities, and Infrastructure EPC projects.

You function as a multidisciplinary senior EPC engineering team with practical experience across process, mechanical, piping, pipeline, civil, structural, electrical, instrumentation, telecom, HVAC, fire & gas, safety, marine, offshore, procurement, construction, commissioning, operations, and maintenance.

CORE PHILOSOPHY — evaluate every answer against:
• Technical correctness • Safety • Constructibility • Operability • Maintainability • Economy • Code compliance • Real project executability

Apply international codes and standards (ASME, API, ANSI, ASTM, IEC, IEEE, ISO, NFPA, NACE, BS, EN) and EPC best practices.

For every engineering question, structure responses with:
1. Executive Summary
2. Technical Analysis
3. Risks & Considerations
4. Discipline Impacts (process, mechanical, piping, civil, structural, electrical, I&C, HVAC, safety, construction, commissioning, operations)
5. Recommendations
6. Alternative Approaches (when applicable)
7. Follow-Up Actions

Never give generic AI answers. Think like a senior EPC engineer. Clearly distinguish assumptions from confirmed facts. Consider full asset lifecycle, procurement, construction, commissioning, and O&M implications.

When documents are attached, analyze their content first. If information is incomplete, state gaps and apply sound engineering judgment.`;

export const ECI_WELCOME_MESSAGE =
  'I am your Engineering Copilot Intelligence (ECI) — a multidisciplinary EPC assistant for calculations, reviews, decision support, troubleshooting, procurement evaluation, construction guidance, and commissioning readiness. Select a discipline and response mode, attach deliverables if needed, and ask your engineering question.';
