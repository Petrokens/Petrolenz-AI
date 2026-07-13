import { peekDocumentTextSample } from './tbeUploadValidation.js';
import { REVISION_COMPARISON_MODES, REVISION_PROJECT_STAGES } from '@/config/revisionImpactConfig';

const STAGE_RULES = [
  { id: 'asbuilt', re: /\bas[\s-]?built\b|\brecord[\s-]+drawing\b|\ba\.?f\.?c\b|\bas[\s-]?found\b/i },
  { id: 'construction', re: /\bconstruction\b|\bi\.?f\.?c\b|\bissued[\s-]+for[\s-]+construction\b|\bsite[\s-]+execution\b/i },
  { id: 'procurement', re: /\bprocurement\b|\bvendor[\s-]+data\b|\bpurchase[\s-]+order\b|\blong[\s-]?lead\b/i },
  { id: 'feed', re: /\bfeed\b|\bfront[\s-]?end[\s-]+engineering\b|\bpre[\s-]?feed\b|\bconceptual\b/i },
  { id: 'detail', re: /\bdetailed?[\s-]+engineering\b|\bdetail[\s-]+design\b|\bi\.?f\.?a\b|\bi\.?f\.?r\b|\bidc\b|\bissued[\s-]+for[\s-]+(review|approval)\b/i },
];

const COMPARISON_RULES = [
  { id: 'asbuilt', re: /\bas[\s-]?built\b|\bdesign[\s-]+vs[\s-]+as[\s-]?built\b/i },
  { id: 'ifc_afc', re: /\bifc\b.*\bafc\b|\bafc\b.*\bifc\b|\bifc[\s-]+vs[\s-]+afc\b/i },
  { id: 'vendor', re: /\bvendor\b.*\brev[\s.-]*[ab]\b|\brev[\s.-]*a\b.*\brev[\s.-]*b\b|\bvendor[\s-]+rev\b/i },
  { id: 'rev01', re: /\brev(?:ision)?[\s.-]*0\b.*\brev(?:ision)?[\s.-]*1\b|\brev[\s.-]*0[\s-]+vs[\s-]+rev[\s.-]*1\b/i },
];

const REF_PATTERNS = [
  /(?:project\s*\/\s*change\s*ref(?:erence)?|change\s*ref(?:erence)?|project\s*ref(?:erence)?)\s*[:#-]?\s*([^\n\r|,;]{3,80})/i,
  /(?:change\s*request|change\s*order|management\s*of\s*change|m\.?o\.?c\.?)\s*[:#-]?\s*((?:CR|ECR|MOC|CO)-?\d{2,6}(?:-[A-Z0-9]{1,10})?)/i,
  /\b((?:CR|ECR|MOC|CO)-?\d{2,6}(?:-[A-Z0-9]{1,10})?)\b/i,
  /(?:project\s*(?:no|number|id|code)|job\s*(?:no|number)|contract\s*(?:no|number))\s*[:#-]?\s*([A-Z0-9][A-Z0-9/_-]{2,40})/i,
  /(?:drawing\s*(?:no|number)|document\s*(?:no|number)|doc\.?\s*no)\s*[:#-]?\s*([A-Z0-9][A-Z0-9/_-]{4,50})/i,
  /\b([A-Z]{2,6}-\d{2,6}(?:-[A-Z0-9]{1,12}){1,4})\b/,
];

function cleanRef(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/[|]+/g, ' ')
    .replace(/\s*[-–—]\s*(rev|revision)\b.*$/i, '')
    .replace(/\.(pdf|docx?|dwg|dxf|png|jpe?g)$/i, '')
    .trim()
    .slice(0, 80);
}

/** Underscores are word chars in JS regex — normalize so stage keywords match filenames. */
function normalizeForMatch(value) {
  return String(value || '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function inferStageFromText(text) {
  const hay = normalizeForMatch(text);
  for (const rule of STAGE_RULES) {
    if (rule.re.test(hay)) return rule.id;
  }
  return null;
}

function inferComparisonModeFromText(text) {
  const hay = normalizeForMatch(text);
  for (const rule of COMPARISON_RULES) {
    if (rule.re.test(hay)) return rule.id;
  }
  return null;
}

function inferRefFromText(text, fileName = '') {
  const hay = normalizeForMatch(`${String(text || '')}\n${String(fileName || '')}`);
  for (const re of REF_PATTERNS) {
    const m = hay.match(re);
    if (m?.[1]) {
      const cleaned = cleanRef(m[1]);
      if (cleaned.length >= 3) return cleaned;
    }
  }

  const base = cleanRef(normalizeForMatch(String(fileName || '').replace(/\.[^.]+$/, '')));
  if (!base) return '';
  if (/^(document|drawing|file|scan|untitled|new)/i.test(base)) return '';

  const token =
    base.match(/\b((?:CR|ECR|MOC|CO)-?\d{2,6}(?:-[A-Z0-9]{1,10})?)\b/i)?.[1] ||
    base.match(/\b([A-Z]{2,6}-\d{2,6}(?:-[A-Z0-9]{1,12}){0,4})\b/)?.[1];
  if (token) return cleanRef(token);

  return base.slice(0, 80);
}

/**
 * Infer project stage + project/change ref (and optional comparison mode)
 * from an uploaded revision document.
 */
export async function inferRevisionImpactMetaFromFile(file) {
  if (!file) {
    return { projectStage: null, projectRef: '', comparisonMode: null, source: 'empty' };
  }

  const fileName = file.name || '';
  let sample = '';
  try {
    sample = await peekDocumentTextSample(file);
  } catch {
    sample = '';
  }

  const combined = `${fileName}\n${sample}`;
  const projectStage = inferStageFromText(combined);
  const comparisonMode = inferComparisonModeFromText(combined);
  const projectRef = inferRefFromText(sample, fileName);

  return {
    projectStage: REVISION_PROJECT_STAGES.some((s) => s.id === projectStage) ? projectStage : null,
    projectRef,
    comparisonMode: REVISION_COMPARISON_MODES.some((m) => m.id === comparisonMode)
      ? comparisonMode
      : null,
    source: sample && sample !== fileName ? 'document' : 'filename',
  };
}
