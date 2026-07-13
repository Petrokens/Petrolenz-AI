import { peekDocumentTextSample } from './tbeUploadValidation.js';
import {
  CONSTRUCTABILITY_CHECK_MODULES,
  CONSTRUCTABILITY_DOC_GROUPS,
  CONSTRUCTABILITY_PROJECT_STAGES,
} from '@/config/constructabilityConfig';

const DOC_GROUP_RULES = [
  { id: 'layout', re: /\b(plot[\s_-]?plan|equipment[\s_-]?layout|3d[\s_-]?model|navisworks|ga[\s_-]?layout|area[\s_-]?layout|general[\s_-]?arrangement)\b/i },
  { id: 'piping', re: /\b(isometric|iso[\s_-]|piping|p&id|line[\s_-]?list|spool|pipe[\s_-]?support)\b/i },
  { id: 'structural', re: /\b(structural|steel|platform|foundation|beam|column|truss)\b/i },
  { id: 'construction', re: /\b(workpack|erection|lift[\s_-]?plan|construction[\s_-]?sequence|method[\s_-]?statement|crane[\s_-]?study)\b/i },
  { id: 'vendor', re: /\b(vendor|equipment[\s_-]?ga|datasheet|weight[\s_-]?data|maintenance[\s_-]?clearance|pump|compressor|exchanger)\b/i },
  { id: 'civil', re: /\b(civil|road|access[\s_-]?route|underground|drainage|paving|tie[\s_-]?in)\b/i },
  { id: 'ei', re: /\b(cable[\s_-]?tray|instrument|junction[\s_-]?box|\bjb\b|electrical|e\s*&\s*i)\b/i },
];

const STAGE_RULES = [
  { id: 'commissioning', re: /\bcommissioning\b|\bstartup\b|\bpre[\s-]?commissioning\b/i },
  { id: 'brownfield', re: /\bbrownfield\b|\bshutdown\b|\btie[\s-]?in\b|\blive[\s-]?plant\b/i },
  { id: 'fabrication', re: /\bfabrication\b|\bshop[\s-]?drawing\b|\bspool[\s-]?fab\b/i },
  { id: 'construction', re: /\bconstruction[\s-]?planning\b|\bi\.?f\.?c\b|\bissued[\s-]+for[\s-]+construction\b/i },
  { id: 'idc', re: /\bidc\b|\bpre[\s-]?ifc\b|\bi\.?f\.?a\b|\bi\.?f\.?r\b/i },
  { id: 'model3d', re: /\b3d[\s-]?model\b|\bnavisworks\b|\bpdms\b|\be3d\b|\bmodel[\s-]?review\b/i },
  { id: 'feed', re: /\bfeed\b|\bfront[\s-]?end\b|\bconceptual\b/i },
  { id: 'detail', re: /\bdetailed?[\s-]+engineering\b|\bdetail[\s-]+design\b/i },
];

const CHECK_RULES = [
  { id: 'crane', re: /\b(crane|lift|lifting|boom|hook|rigging|heavy[\s_-]?lift)\b/i },
  { id: 'welding', re: /\b(weld|welding|ndt|n\.d\.t|radiograph|ut\b|mt\b)\b/i },
  { id: 'maint', re: /\b(maintenance|motor[\s_-]?removal|pump[\s_-]?pull|manway|access[\s_-]?for[\s_-]?maint)\b/i },
  { id: 'access', re: /\b(access|clearance|working[\s_-]?space|reach|platform)\b/i },
  { id: 'erection', re: /\b(erection|sequence|install[\s_-]?order|steel[\s_-]?erect)\b/i },
  { id: 'brownfield', re: /\b(brownfield|shutdown|live[\s_-]?plant|temporary[\s_-]?bypass)\b/i },
  { id: 'fab', re: /\b(fabricat|spool|shop|module[\s_-]?lift|transport)\b/i },
  { id: 'temp', re: /\b(temporary[\s_-]?work|temp[\s_-]?support|scaffold|opening)\b/i },
  { id: 'ergo', re: /\b(ergonomic|human[\s_-]?factor|ladder|reachability|handwheel)\b/i },
];

/** Map document group → default checks when filenames are sparse. */
const GROUP_DEFAULT_CHECKS = {
  layout: ['access', 'crane', 'maint'],
  piping: ['access', 'welding', 'maint'],
  structural: ['access', 'erection', 'crane'],
  construction: ['crane', 'erection', 'temp', 'access'],
  vendor: ['crane', 'maint', 'access'],
  civil: ['access', 'crane', 'brownfield'],
  ei: ['access', 'maint', 'ergo'],
};

const REF_PATTERNS = [
  /(?:project\s*(?:no|number|id|code|ref)|job\s*(?:no|number)|area)\s*[:#-]?\s*([A-Z0-9][A-Z0-9/_-]{2,40})/i,
  /(?:drawing\s*(?:no|number)|document\s*(?:no|number)|doc\.?\s*no)\s*[:#-]?\s*([A-Z0-9][A-Z0-9/_-]{4,50})/i,
  /\b([A-Z]{2,6}-\d{2,6}(?:-[A-Z0-9]{1,12}){1,4})\b/,
];

function normalizeForMatch(value) {
  return String(value || '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function cleanRef(value) {
  return String(value || '')
    .replace(/\s+/g, ' ')
    .replace(/\.(pdf|docx?|dwg|dxf|png|jpe?g|nwd|rvm)$/i, '')
    .trim()
    .slice(0, 80);
}

function scoreRules(text, rules) {
  const hay = normalizeForMatch(text);
  const scores = new Map();
  for (const rule of rules) {
    if (rule.re.test(hay)) {
      scores.set(rule.id, (scores.get(rule.id) || 0) + 1);
    }
  }
  return scores;
}

function topId(scores) {
  let bestId = null;
  let best = 0;
  for (const [id, score] of scores.entries()) {
    if (score > best) {
      best = score;
      bestId = id;
    }
  }
  return bestId;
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
  if (!base || /^(document|drawing|file|scan|untitled|new)/i.test(base)) return '';
  return base.slice(0, 80);
}

/**
 * Infer constructability inputs only from user-uploaded files (no demo defaults).
 */
export async function inferConstructabilityMetaFromFiles(files) {
  const list = Array.isArray(files) ? files.filter(Boolean) : [];
  if (!list.length) {
    return {
      docGroup: null,
      projectStage: null,
      projectRef: '',
      enabledCheckIds: [],
      source: 'empty',
    };
  }

  const nameBlob = list.map((f) => f.name || '').join('\n');
  let sampleBlob = '';
  const peekTargets = list.slice(0, 3);
  for (const file of peekTargets) {
    try {
      const sample = await peekDocumentTextSample(file);
      if (sample) sampleBlob += `\n${sample}`;
    } catch {
      /* filename-only inference */
    }
  }

  const combined = `${nameBlob}\n${sampleBlob}`;
  const groupScores = scoreRules(combined, DOC_GROUP_RULES);
  const stageScores = scoreRules(combined, STAGE_RULES);
  const checkScores = scoreRules(combined, CHECK_RULES);

  let docGroup = topId(groupScores);
  if (!docGroup || !CONSTRUCTABILITY_DOC_GROUPS.some((g) => g.id === docGroup)) {
    docGroup = 'layout';
  }

  let projectStage = topId(stageScores);
  if (!projectStage || !CONSTRUCTABILITY_PROJECT_STAGES.some((s) => s.id === projectStage)) {
    projectStage = null;
  }

  const enabledCheckIds = [];
  for (const [id, score] of checkScores.entries()) {
    if (score > 0 && CONSTRUCTABILITY_CHECK_MODULES.some((m) => m.id === id)) {
      enabledCheckIds.push(id);
    }
  }

  if (!enabledCheckIds.length) {
    for (const id of GROUP_DEFAULT_CHECKS[docGroup] || ['access', 'crane', 'welding']) {
      if (CONSTRUCTABILITY_CHECK_MODULES.some((m) => m.id === id)) {
        enabledCheckIds.push(id);
      }
    }
  }

  const projectRef = inferRefFromText(sampleBlob, list[0]?.name || '');

  return {
    docGroup,
    projectStage,
    projectRef,
    enabledCheckIds: [...new Set(enabledCheckIds)],
    source: sampleBlob.trim() ? 'document' : 'filename',
  };
}
