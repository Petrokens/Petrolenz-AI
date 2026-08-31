const STOPWORDS = new Set([
  'and',
  'the',
  'for',
  'with',
  'from',
  'into',
  'document',
  'report',
  'study',
  'procedure',
  'checklist',
  'process',
  'etc',
]);

/**
 * Extra aliases applied when the dropdown type name itself matches.
 * Short tokens (pid, pfd, hmb) only score as whole filename tokens.
 */
const TYPE_ALIAS_RULES = [
  { test: /p\s*&\s*id|piping and instrumentation/i, aliases: ['pid', 'p&id', 'p-id', 'pnid', 'pandid'] },
  { test: /process flow diagram|\bpfd\b/i, aliases: ['pfd', 'ufd', 'bfd', 'process flow'] },
  { test: /design basis|\bpdb\b|\bbod\b/i, aliases: ['pdb', 'bod', 'design basis', 'basis of design'] },
  { test: /heat and material|h\s*&\s*m\s*b|\bhmb\b/i, aliases: ['hmb', 'h&mb', 'heat and material', 'material balance'] },
  { test: /cause and effect|c\s*&\s*e/i, aliases: ['c&e', 'ce matrix', 'cause and effect', 'cause effect'] },
  { test: /data\s*sheet/i, aliases: ['datasheet', 'data sheet', 'mds', 'eds'] },
  { test: /line list|line designation|\bldt\b/i, aliases: ['line list', 'linelist', 'ldt', 'line designation'] },
  { test: /equipment list/i, aliases: ['equipment list', 'equipmentlist'] },
  { test: /control philosophy|safeguarding philosophy|esd philosophy/i, aliases: ['control philosophy', 'safeguarding', 'esd philosophy'] },
  { test: /\bpsv\b|relief|blowdown|flare/i, aliases: ['psv', 'prv', 'relief', 'blowdown', 'flare'] },
  { test: /simulation/i, aliases: ['simulation', 'hysys', 'unisim'] },
  { test: /performance test|guarantee test/i, aliases: ['performance test', 'guarantee test'] },
  { test: /design calculation/i, aliases: ['calculation', 'hydraulics', 'sizing'] },
  { test: /isometric/i, aliases: ['isometric', 'iso drawing'] },
  { test: /plot plan/i, aliases: ['plot plan', 'plotplan'] },
  { test: /general arrangement/i, aliases: ['general arrangement', 'ga drawing'] },
  { test: /single line|\bsld\b/i, aliases: ['sld', 'single line'] },
  { test: /cable schedule/i, aliases: ['cable schedule'] },
  { test: /instrument index/i, aliases: ['instrument index'] },
  { test: /loop diagram/i, aliases: ['loop diagram'] },
];

function stripExtension(fileName) {
  return String(fileName || '').replace(/\.[^.\\/]+$/, '');
}

function normalizePhrase(value) {
  return String(value || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[_./\\-]+/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compact(value) {
  return normalizePhrase(value).replace(/\s+/g, '');
}

function filenameTokens(fileName) {
  const base = stripExtension(fileName)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase();
  return base
    .split(/[^a-z0-9]+/i)
    .map((t) => t.trim())
    .filter(Boolean);
}

function typeAbbreviations(type) {
  const fromParens = [...String(type).matchAll(/\(([^)]+)\)/g)].map((m) => normalizePhrase(m[1]));
  const fromSlash = String(type)
    .split('/')
    .map((part) => normalizePhrase(part))
    .filter((part) => part && part.length <= 6);
  return [...new Set([...fromParens, ...fromSlash].filter(Boolean))];
}

function aliasesForType(type) {
  const aliases = [...typeAbbreviations(type)];
  for (const rule of TYPE_ALIAS_RULES) {
    if (rule.test.test(type)) aliases.push(...rule.aliases);
  }
  return [...new Set(aliases.map((a) => normalizePhrase(a)).filter(Boolean))];
}

function scoreType(type, haystack, tokens) {
  const typeNorm = normalizePhrase(type);
  if (!typeNorm) return 0;

  const hayNorm = normalizePhrase(haystack);
  const hayCompact = compact(haystack);
  let score = 0;

  if (typeNorm.length >= 4 && hayNorm.includes(typeNorm)) {
    score += 120 + typeNorm.length;
  }

  const typeCompact = compact(type);
  if (typeCompact.length >= 6 && hayCompact.includes(typeCompact)) {
    score += 90 + Math.min(typeCompact.length, 40);
  }

  for (const alias of aliasesForType(type)) {
    const aliasCompact = alias.replace(/\s+/g, '');
    if (aliasCompact.length <= 2) continue;
    if (alias.includes(' ')) {
      if (hayNorm.includes(alias)) score += 55 + alias.length;
      continue;
    }
    if (tokens.includes(aliasCompact) || tokens.includes(alias)) {
      score += 70 + aliasCompact.length;
    } else if (aliasCompact.length >= 4 && hayCompact.includes(aliasCompact)) {
      score += 40 + aliasCompact.length;
    }
  }

  const typeTokens = typeNorm.split(' ').filter((t) => t.length >= 3 && !STOPWORDS.has(t));
  for (const token of typeTokens) {
    if (tokens.includes(token) || hayNorm.includes(token)) {
      score += token.length >= 5 ? token.length * 4 : token.length * 2;
    }
  }

  return score;
}

/**
 * Pick the best matching dropdown type from a file name or text sample.
 * @param {string} haystack
 * @param {string[]} documentTypes
 * @returns {string} matched type or ''
 */
export function inferDocumentTypeFromHaystack(haystack, documentTypes = []) {
  const types = Array.isArray(documentTypes) ? documentTypes.filter(Boolean) : [];
  if (!haystack || !types.length) return '';

  const tokens = filenameTokens(haystack);
  const ranked = types
    .map((type) => ({ type, score: scoreType(type, haystack, tokens) }))
    .sort((a, b) => b.score - a.score);

  const best = ranked[0];
  const second = ranked[1];
  if (!best || best.score < 28) return '';
  if (second && second.score >= best.score - 6 && second.score >= 28) {
    return best.score - second.score >= 4 ? best.type : '';
  }
  return best.type;
}

/**
 * Infer QA/QC document type from an uploaded file (filename first, then a short text peek).
 * @param {File} file
 * @param {string[]} documentTypes
 * @returns {Promise<{ type: string, source: 'filename' | 'document' | '' }>}
 */
export async function inferDocumentTypeFromFile(file, documentTypes = []) {
  if (!file?.name) return { type: '', source: '' };

  const fromName = inferDocumentTypeFromHaystack(file.name, documentTypes);
  if (fromName) return { type: fromName, source: 'filename' };

  try {
    const { peekDocumentTextSample } = await import('./tbeUploadValidation.js');
    const sample = await peekDocumentTextSample(file);
    const fromText = inferDocumentTypeFromHaystack(`${file.name}\n${sample || ''}`, documentTypes);
    if (fromText) return { type: fromText, source: 'document' };
  } catch {
    /* filename-only */
  }

  return { type: '', source: '' };
}
