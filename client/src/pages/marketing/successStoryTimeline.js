import { caseStudies } from './caseStudiesData';

/** Module order aligned with Petrolenz platform (01–08). */
export const SUCCESS_STORY_MODULE_ORDER = [
  'dqi',
  'tei',
  'cdi',
  'rii',
  'cri',
  'pri',
  'pci',
  'edi',
];

const FLOW_LABELS = ['Challenge', 'Deploy', 'Results', 'Value', 'Outcome'];

function firstSentence(text) {
  if (!text) return '';
  const match = text.match(/^[^.!?]+[.!?]/);
  return match ? match[0].trim() : text.slice(0, 120).trim();
}

function deploySummary(study) {
  const intro = study.implementation?.intro ?? study.implementation?.title ?? '';
  const deliverables = study.implementation?.deliverables ?? [];
  const withCount = deliverables.find((d) => d.count);
  if (withCount) {
    return `${firstSentence(intro)} ${withCount.count} ${withCount.label.toLowerCase()} analyzed.`;
  }
  if (deliverables.length) {
    return `${firstSentence(intro)} ${deliverables.length} document types reviewed.`;
  }
  return firstSentence(intro);
}

function challengeSummary(study) {
  const intro = study.challenge?.intro ?? '';
  const firstBullet = study.challenge?.bullets?.[0];
  if (firstBullet) {
    return `${firstSentence(intro)} ${firstBullet}.`;
  }
  return firstSentence(intro);
}

function resultsSummary(study) {
  const total = study.findings?.total;
  const label = study.findings?.footerLabel ?? 'assessment outputs';
  if (total) {
    return `${total.toLocaleString()} ${label.toLowerCase()} identified across the engagement.`;
  }
  return study.marketingQuote ?? study.metric;
}

function valueSummary(study) {
  const total = study.businessImpact?.totalValue;
  return total ? `${total} in measurable project value delivered.` : study.metric;
}

function buildFlow(study) {
  return [
    {
      label: FLOW_LABELS[0],
      summary: challengeSummary(study),
    },
    {
      label: FLOW_LABELS[1],
      summary: deploySummary(study),
    },
    {
      label: FLOW_LABELS[2],
      summary: resultsSummary(study),
    },
    {
      label: FLOW_LABELS[3],
      summary: valueSummary(study),
    },
    {
      label: FLOW_LABELS[4],
      summary: firstSentence(study.clientOutcome ?? study.marketingQuote ?? ''),
    },
  ];
}

export function getSuccessStoryTimeline() {
  return SUCCESS_STORY_MODULE_ORDER.map((slug, index) => {
    const study = caseStudies.find((s) => s.slug === slug);
    if (!study) return null;

    const meta = study.projectMeta ?? {};
    return {
      order: String(index + 1).padStart(2, '0'),
      slug: study.slug,
      moduleKind: study.moduleKind,
      title: study.shortTitle ?? study.title,
      icon: study.icon,
      accent: study.accent,
      status: study.status,
      metric: study.metric,
      marketingQuote: study.marketingQuote,
      client: meta.client,
      project: meta.project,
      location: meta.location,
      phase: meta.phase,
      flow: buildFlow(study),
    };
  }).filter(Boolean);
}

export const SUCCESS_STORY_SUMMARY = {
  modules: SUCCESS_STORY_MODULE_ORDER.length,
  headline: 'Eight production modules. Eight global EPC success stories.',
  subline:
    'Each Petrolenz module has been validated on real capital projects — from quality assurance and procurement through constructability, controls, and risk intelligence.',
};
