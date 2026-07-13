/** Timed demo chapters: start (seconds) + arrow-style subtitle copy. */
export const DEMO_VIDEO_CHAPTERS = {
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
};

// Alias for eci video file mapped to EDI case study
DEMO_VIDEO_CHAPTERS.eci = DEMO_VIDEO_CHAPTERS.edi;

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
