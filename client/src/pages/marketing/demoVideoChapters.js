/** Timed demo chapters: start (seconds) + arrow-style subtitle copy. */
export const DEMO_VIDEO_CHAPTERS = {
  dqi: [
    {
      start: 0,
      text: 'Platform hub → Launch QA / QC (DQI)',
    },
    {
      start: 16,
      text: 'QA/QC workspace → Discipline · Project · Upload',
    },
    {
      start: 36,
      text: 'Document package → Specs · drawings · datasheets',
    },
    {
      start: 58,
      text: 'Full scan → OCR · vision · technical completeness',
    },
    {
      start: 82,
      text: 'Findings → Standards gaps · cross-ref issues',
    },
    {
      start: 102,
      text: 'Report → QA/QC score · issue log · export',
    },
  ],
  cdi: [
    {
      start: 0,
      text: 'Platform hub → Launch Cross-Document Intelligence',
    },
    {
      start: 8,
      text: 'CDI workspace → Coordination dashboard',
    },
    {
      start: 16,
      text: 'Knowledge graph → Entities · links · issue summary',
    },
    {
      start: 28,
      text: 'Actions → Discipline gaps · recent scans',
    },
    {
      start: 38,
      text: 'Report → Coordination cover · run header',
    },
    {
      start: 48,
      text: 'Findings → Cross-ref conflicts · severity · export',
    },
  ],
  pci: [
    {
      start: 0,
      text: 'Platform hub → Launch PCI Controls',
    },
    {
      start: 12,
      text: 'Controls workspace → Live session ready',
    },
    {
      start: 24,
      text: 'Mode · EPC area · Project → Ask project health',
    },
    {
      start: 42,
      text: 'PCI analyzing → Schedule · cost · progress signals',
    },
    {
      start: 55,
      text: 'Project Health → Green / Amber / Red by EPC area',
    },
    {
      start: 70,
      text: 'Next → Critical path · EVA · forecasting · recovery',
    },
  ],
  pri: [
    {
      start: 0,
      text: 'Platform hub → Launch PRI Risk Intel',
    },
    {
      start: 14,
      text: 'PRI dashboard → Early warning · top risks · cascade',
    },
    {
      start: 32,
      text: 'Risk command center → Mode · Domain · Project',
    },
    {
      start: 52,
      text: 'pri> Run scan → Top risks · 90-day forecast',
    },
    {
      start: 72,
      text: 'Risk briefing → Probability scale · Top risks',
    },
    {
      start: 95,
      text: 'Severity · Probability · Impact → Mitigation actions',
    },
  ],
  edi: [
    {
      start: 0,
      text: 'Platform hub → Launch Engineering Copilot (ECI)',
    },
    {
      start: 18,
      text: 'Engineering workspace → Mode · Discipline · Project',
    },
    {
      start: 38,
      text: 'Ask → ASME VIII & API 520 PSV sizing checks',
    },
    {
      start: 68,
      text: 'ECI response → Credible overpressure scenario review',
    },
    {
      start: 96,
      text: 'API 520 sizing basis → Design guidance package',
    },
    {
      start: 125,
      text: 'Next → HAZOP actions · constructability · deliverables',
    },
  ],
  tei: [
    {
      start: 0,
      text: 'Platform hub → Launch TBE & TQ',
    },
    {
      start: 18,
      text: 'Bid desk → Upload MR · vendor package · support docs',
    },
    {
      start: 45,
      text: 'Full document scan → OCR · vision · package extract',
    },
    {
      start: 80,
      text: 'AI engine → Compliance matrix · deviations · TQ/CQ',
    },
    {
      start: 120,
      text: 'Structured report → Cover · comparison · queries',
    },
    {
      start: 160,
      text: 'Export → PDF · Excel · procurement-ready output',
    },
  ],
  cri: [
    {
      start: 0,
      text: 'Platform hub → Launch Constructability Review',
    },
    {
      start: 16,
      text: 'CRI workspace → Upload plot plan · layout package',
    },
    {
      start: 40,
      text: 'Check modules → Access · clash · lift · laydown',
    },
    {
      start: 70,
      text: 'Full OCR + vision scan → Drawing intelligence',
    },
    {
      start: 105,
      text: 'Findings → Site buildability · execution readiness',
    },
    {
      start: 140,
      text: 'Report → Prioritized constructability actions',
    },
  ],
  rii: [
    {
      start: 0,
      text: 'Platform hub → Launch Revision Impact Analyzer',
    },
    {
      start: 15,
      text: 'RII workspace → Baseline vs updated package',
    },
    {
      start: 38,
      text: 'Compare revisions → Tags · sizes · deliverables',
    },
    {
      start: 68,
      text: 'Impact map → Downstream disciplines & packages',
    },
    {
      start: 100,
      text: 'Change briefing → Dependencies · risk · MOC cues',
    },
    {
      start: 130,
      text: 'Report → Actionable revision impact summary',
    },
  ],
};

// Aliases for video file / case-study slug variants
DEMO_VIDEO_CHAPTERS['qa-qc'] = DEMO_VIDEO_CHAPTERS.dqi;
DEMO_VIDEO_CHAPTERS.qaqc = DEMO_VIDEO_CHAPTERS.dqi;
DEMO_VIDEO_CHAPTERS['cross-doc'] = DEMO_VIDEO_CHAPTERS.cdi;
DEMO_VIDEO_CHAPTERS.crossdoc = DEMO_VIDEO_CHAPTERS.cdi;
DEMO_VIDEO_CHAPTERS.eci = DEMO_VIDEO_CHAPTERS.edi;
DEMO_VIDEO_CHAPTERS.ria = DEMO_VIDEO_CHAPTERS.rii;
DEMO_VIDEO_CHAPTERS['tbe-tq'] = DEMO_VIDEO_CHAPTERS.tei;
DEMO_VIDEO_CHAPTERS.tbetq = DEMO_VIDEO_CHAPTERS.tei;

export function getDemoChapters(slug) {
  if (!slug) return [];
  return DEMO_VIDEO_CHAPTERS[String(slug).toLowerCase()] || [];
}

export function formatVideoTime(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function findChapterIndex(chapters, currentTime) {
  if (!chapters?.length) return -1;
  let index = 0;
  for (let i = 0; i < chapters.length; i += 1) {
    if (currentTime >= chapters[i].start) index = i;
    else break;
  }
  return index;
}
