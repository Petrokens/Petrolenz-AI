import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchProcessReport,
  generateProcessReportStream,
  printProcessReportPdf,
} from '../../services/processReportService';
import ReportMarkdownView from '../../components/Common/ReportMarkdownView';
import DocumentImageReaderSection from '../../components/Common/DocumentImageReaderSection';
import {
  validateTbePrimaryDocumentBundle,
  validateTbeReferenceEngineering,
} from '../../utils/tbeUploadValidation';
import {
  AlertTriangle,
  BarChart3,
  Check,
  ClipboardCheck,
  FileText,
  FilePenLine,
  Loader2,
  MessageSquare,
  Paperclip,
  Printer,
  Scale,
  Search,
  Share2,
  Upload,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

const MAX_REFERENCE_FILES = 12;
const PRIMARY_NAME_RE = /\.(pdf|docx|txt|csv|md)$/i;

function primaryFileKey(file) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

function supportFileKey(file) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

function filterPrimaryExtensionFiles(fileList) {
  if (!fileList?.length) return [];
  return [...fileList].filter((f) => f && PRIMARY_NAME_RE.test(String(f.name || '').toLowerCase()));
}

async function getPdfPageCount(file) {
  if (!file || !file.name?.toLowerCase().endsWith('.pdf')) return null;
  try {
    const pdfjsLib = await import('pdfjs-dist');
    if (pdfjsLib?.GlobalWorkerOptions) {
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.4.168'}/build/pdf.worker.min.mjs`;
    }
    const data = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    return pdf.numPages || null;
  } catch {
    return null;
  }
}

/** System workflow (infographic steps 1–5 = TBE run, 6–8 = TQ run). Regexes match streaming log output. */
const TBE_PHASE1_STEPS = [
  { key: 'package', label: 'Document Upload', detail: 'MR, vendor docs & TQ replies', re: null },
  {
    key: 'cover',
    label: 'Data Extraction',
    detail: 'PDF, Word, Excel & OCR',
    re: /extract|OCR|pars|ingest|reading|scanned|machine\s*readable/i,
  },
  {
    key: 'matrix',
    label: 'Requirement Mapping',
    detail: 'Golden requirement list',
    re: /requirement|golden|mapping|classif|MR\s*requirement/i,
  },
  {
    key: 'deviation',
    label: 'TBE Comparison (AI)',
    detail: 'Match / partial / NC',
    re: /compliance\s*matrix|compliance\s*row|tabular|match|partial|not\s*compliant|evidence/i,
  },
  {
    key: 'summary',
    label: 'Deviation Identification',
    detail: 'Gaps, impact & criticality',
    re: /deviation|risk\s*log|non[\s-]*conform|missing|unclear|impact/i,
  },
];

const TBE_PHASE2_STEPS = [
  {
    key: 'link',
    label: 'TQ Generation (AI)',
    detail: 'Auto-build vendor queries',
    re: /linkage to tbe|SECTION 1:|generat.*TQ|technical\s*quer|\bTQ[\s:.#\-]*\d/i,
  },
  {
    key: 'tq',
    label: 'TQ Replies Processing',
    detail: 'Upload & AI review',
    re: /reply|replies|SECTION 2:|review.*repl|upload.*repl/i,
  },
  {
    key: 'cq',
    label: 'Scoring & Ranking',
    detail: 'Compliance score & rank',
    re: /\bCQ[\s:.#\-]*\d|commercial|SECTION 3:|\bsummary\b|recommend|overall\s*score|rank/i,
  },
];

const ALL_RUN_STEPS = [...TBE_PHASE1_STEPS, ...TBE_PHASE2_STEPS];

const STEP_PRESENTATION = {
  package: {
    theme: 'blue',
    Icon: Upload,
    bullets: ['Upload MR', 'Vendor documents', 'TQ replies (if any)'],
    footer: 'All documents are stored securely.',
  },
  cover: {
    theme: 'emerald',
    Icon: FileText,
    bullets: ['Text from PDF, Word, Excel', 'Tables, charts & figures', 'OCR for scanned documents'],
    footer: 'Raw data converted to machine readable format.',
  },
  matrix: {
    theme: 'amber',
    Icon: ClipboardCheck,
    bullets: ['Extract MR requirements', 'Create golden requirement list', 'Classify by category'],
    footer: 'Structured & standardized requirement list created.',
  },
  deviation: {
    theme: 'violet',
    Icon: Scale,
    bullets: ['Compare vendor docs vs MR', 'Match, partial, not compliant', 'Evidence captured'],
    footer: 'Item by item comparison with compliance status.',
  },
  summary: {
    theme: 'teal',
    Icon: Search,
    bullets: ['Missing, unclear or deviated items', 'Deviation details & impact'],
    footer: 'All deviations listed with details and criticality.',
  },
  link: {
    theme: 'rose',
    Icon: MessageSquare,
    bullets: ['Auto-generate TQs for deviations', 'Reference, clause & required info'],
    footer: 'TQ list prepared and sent to vendors.',
  },
  tq: {
    theme: 'indigo',
    Icon: FilePenLine,
    bullets: ['Vendors reply to TQs', 'Replies uploaded and processed', 'AI reviews vs requirements'],
    footer: 'Replies mapped and status updated.',
  },
  cq: {
    theme: 'green',
    Icon: BarChart3,
    bullets: ['Score vendors on compliance', 'Overall ranking generated'],
    footer: 'Vendors ranked based on technical compliance.',
  },
};

const STEP_THEME_CLASSES = {
  blue: {
    card: 'border-blue-200/90 dark:border-blue-800/50',
    cardActive: 'border-blue-500 shadow-md shadow-blue-900/10 ring-2 ring-blue-500/25 dark:border-blue-400 dark:ring-blue-400/20',
    cardDone: 'border-emerald-400/70 dark:border-emerald-500/50',
    badge: 'bg-blue-600 text-white dark:bg-blue-500',
    iconWrap: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
    footer: 'bg-blue-50/90 text-blue-950/85 dark:bg-blue-950/35 dark:text-blue-100/90',
    rail: 'bg-blue-500',
  },
  emerald: {
    card: 'border-emerald-200/90 dark:border-emerald-800/50',
    cardActive: 'border-emerald-500 shadow-md shadow-emerald-900/10 ring-2 ring-emerald-500/25 dark:border-emerald-400',
    cardDone: 'border-emerald-400/70 dark:border-emerald-500/50',
    badge: 'bg-emerald-600 text-white dark:bg-emerald-500',
    iconWrap: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    footer: 'bg-emerald-50/90 text-emerald-950/85 dark:bg-emerald-950/35 dark:text-emerald-100/90',
    rail: 'bg-emerald-500',
  },
  amber: {
    card: 'border-amber-200/90 dark:border-amber-800/50',
    cardActive: 'border-amber-500 shadow-md shadow-amber-900/10 ring-2 ring-amber-500/25 dark:border-amber-400',
    cardDone: 'border-emerald-400/70 dark:border-emerald-500/50',
    badge: 'bg-amber-600 text-white dark:bg-amber-500',
    iconWrap: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300',
    footer: 'bg-amber-50/90 text-amber-950/85 dark:bg-amber-950/35 dark:text-amber-100/90',
    rail: 'bg-amber-500',
  },
  violet: {
    card: 'border-violet-200/90 dark:border-violet-800/50',
    cardActive: 'border-violet-500 shadow-md shadow-violet-900/10 ring-2 ring-violet-500/25 dark:border-violet-400',
    cardDone: 'border-emerald-400/70 dark:border-emerald-500/50',
    badge: 'bg-violet-600 text-white dark:bg-violet-500',
    iconWrap: 'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300',
    footer: 'bg-violet-50/90 text-violet-950/85 dark:bg-violet-950/35 dark:text-violet-100/90',
    rail: 'bg-violet-500',
  },
  teal: {
    card: 'border-teal-200/90 dark:border-teal-800/50',
    cardActive: 'border-teal-500 shadow-md shadow-teal-900/10 ring-2 ring-teal-500/25 dark:border-teal-400',
    cardDone: 'border-emerald-400/70 dark:border-emerald-500/50',
    badge: 'bg-teal-600 text-white dark:bg-teal-500',
    iconWrap: 'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
    footer: 'bg-teal-50/90 text-teal-950/85 dark:bg-teal-950/35 dark:text-teal-100/90',
    rail: 'bg-teal-500',
  },
  indigo: {
    card: 'border-indigo-200/90 dark:border-indigo-800/50',
    cardActive: 'border-indigo-500 shadow-md shadow-indigo-900/10 ring-2 ring-indigo-500/25 dark:border-indigo-400',
    cardDone: 'border-emerald-400/70 dark:border-emerald-500/50',
    badge: 'bg-indigo-600 text-white dark:bg-indigo-500',
    iconWrap: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
    footer: 'bg-indigo-50/90 text-indigo-950/85 dark:bg-indigo-950/35 dark:text-indigo-100/90',
    rail: 'bg-indigo-500',
  },
  rose: {
    card: 'border-rose-200/90 dark:border-rose-800/50',
    cardActive: 'border-rose-500 shadow-md shadow-rose-900/10 ring-2 ring-rose-500/25 dark:border-rose-400',
    cardDone: 'border-emerald-400/70 dark:border-emerald-500/50',
    badge: 'bg-rose-600 text-white dark:bg-rose-500',
    iconWrap: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
    footer: 'bg-rose-50/90 text-rose-950/85 dark:bg-rose-950/35 dark:text-rose-100/90',
    rail: 'bg-rose-500',
  },
  green: {
    card: 'border-green-200/90 dark:border-green-800/50',
    cardActive: 'border-green-600 shadow-md shadow-green-900/10 ring-2 ring-green-600/25 dark:border-green-400',
    cardDone: 'border-emerald-400/70 dark:border-emerald-500/50',
    badge: 'bg-green-700 text-white dark:bg-green-600',
    iconWrap: 'bg-green-50 text-green-800 dark:bg-green-950/50 dark:text-green-300',
    footer: 'bg-green-50/90 text-green-950/85 dark:bg-green-950/35 dark:text-green-100/90',
    rail: 'bg-green-600',
  },
};

function BundleWorkflowStepCard({ step, index, total, done, active, isGenerating }) {
  const pres = STEP_PRESENTATION[step.key] ?? {
    theme: 'blue',
    Icon: BarChart3,
    bullets: [step.detail],
    footer: step.detail,
  };
  const theme = STEP_THEME_CLASSES[pres.theme] ?? STEP_THEME_CLASSES.blue;
  const { Icon } = pres;
  const stepNum = index + 1;

  const cardState = done
    ? theme.cardDone
    : active
      ? theme.cardActive
      : theme.card;

  return (
    <article
      title={step.detail}
      aria-current={active ? 'step' : undefined}
      className={`relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition-all duration-300 dark:bg-zinc-900/95 ${cardState} ${
        done ? 'opacity-95' : active ? 'z-[1] ring-1 ring-amber-400/40 dark:ring-amber-500/30' : 'opacity-80'
      }`}
    >
      <div className={`h-0.5 w-full ${done ? 'bg-emerald-500' : theme.rail}`} aria-hidden />
      <div className="flex flex-1 flex-col px-2 pb-2 pt-1.5">
        <div className="flex items-start justify-between gap-1">
          <span
            className={`inline-flex items-center rounded px-1.5 py-px text-[8px] font-bold uppercase tracking-wide ${
              done ? 'bg-emerald-600 text-white' : theme.badge
            }`}
          >
            {stepNum}
          </span>
          {done ? (
            <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-emerald-500 text-white" aria-label="Complete">
              <Check className="h-2.5 w-2.5" aria-hidden />
            </span>
          ) : active && isGenerating ? (
            <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
              <Loader2 className="h-2.5 w-2.5 animate-spin" aria-hidden />
            </span>
          ) : (
            <span className="text-[8px] font-semibold tabular-nums text-stone-400 dark:text-zinc-500">
              {stepNum}/{total}
            </span>
          )}
        </div>
        <div
          className={`mx-auto mt-1.5 flex h-7 w-7 items-center justify-center rounded-md ${theme.iconWrap}`}
          aria-hidden
        >
          <Icon className="h-3.5 w-3.5 stroke-[1.75]" />
        </div>
        <h4 className="mt-1 line-clamp-2 text-center text-[9px] font-bold leading-tight text-stone-900 dark:text-stone-50">
          {step.label}
        </h4>
        <ul className="mt-1 flex-1 space-y-0.5">
          {pres.bullets.map((line) => (
            <li
              key={line}
              className="flex gap-1 text-[7px] leading-snug text-stone-600 dark:text-zinc-400 sm:text-[8px]"
            >
              <span className="mt-[0.3rem] h-0.5 w-0.5 shrink-0 rounded-full bg-stone-400 dark:bg-zinc-500" aria-hidden />
              <span className="line-clamp-2">{line}</span>
            </li>
          ))}
        </ul>
        <p className={`mt-1.5 line-clamp-2 rounded px-1.5 py-1 text-center text-[7px] font-medium leading-snug sm:text-[8px] ${theme.footer}`}>
          {pres.footer}
        </p>
      </div>
    </article>
  );
}

/**
 * TBE/TQ-only runner: same streaming API as discipline QA, but UI is a bid-desk composer
 * (not the shared Process / QA–QC stepper + console layout).
 */
export default function TbeTqRunner({
  documentTypes,
  documentTypeFieldLabel = 'Package type',
  supportModalDescription,
  pageTitle = 'TBE / TQ',
  pageDescription,
  /** Short product intro shown as a compact card (preferred over a long pageDescription). */
  introLead,
  introBullets,
  generateButtonLabel = 'Run TBE (phase 1)',
  generatingButtonLabel = 'Generating…',
  initialLogs = [],
  reportCategory = 'TBE / Procurement',
}) {
  const [documentType, setDocumentType] = useState('');
  const [mainDocuments, setMainDocuments] = useState([]);
  const [supportDocuments, setSupportDocuments] = useState([]);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [logs, setLogs] = useState(initialLogs);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genPhase, setGenPhase] = useState(null);
  const [tbeReport, setTbeReport] = useState(null);
  const [tqReport, setTqReport] = useState(null);
  const [tqSkipped, setTqSkipped] = useState(false);
  const [reportModalTab, setReportModalTab] = useState('tbe');
  const [error, setError] = useState('');
  const [mainDocumentPageCount, setMainDocumentPageCount] = useState(null);
  const [isPageCountLoading, setIsPageCountLoading] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [dragPrimary, setDragPrimary] = useState(false);
  const [fileValidationMessage, setFileValidationMessage] = useState('');
  const [isValidatingPrimaryFile, setIsValidatingPrimaryFile] = useState(false);
  const [isValidatingSupportFile, setIsValidatingSupportFile] = useState(false);
  const activityRef = useRef(null);
  const reportMarkdownAnchorRef = useRef(null);
  const primaryFileRef = useRef(null);
  const supportFileRef = useRef(null);
  const prevPrimaryCountRef = useRef(0);

  const resolvedDocumentType = documentType;
  const primaryPreviewFile = useMemo(
    () =>
      mainDocuments.find((f) => f.name?.toLowerCase().endsWith('.pdf')) ?? mainDocuments[0] ?? null,
    [mainDocuments],
  );
  const locked = Boolean(resolvedDocumentType && mainDocuments.length > 0 && !fileValidationMessage);
  const canRunTbe =
    Boolean(resolvedDocumentType && mainDocuments.length > 0) &&
    !fileValidationMessage &&
    !isValidatingPrimaryFile &&
    !isGenerating &&
    !tbeReport;
  const canRunTq = Boolean(tbeReport && !tqReport && !tqSkipped && !isGenerating && mainDocuments.length > 0);

  const primaryBundleSig = useMemo(
    () => mainDocuments.map(primaryFileKey).join('|'),
    [mainDocuments],
  );

  const primaryTotalBytes = useMemo(
    () => mainDocuments.reduce((sum, f) => sum + (f.size || 0), 0),
    [mainDocuments],
  );

  const pdfFileCount = useMemo(
    () => mainDocuments.filter((f) => f.name?.toLowerCase().endsWith('.pdf')).length,
    [mainDocuments],
  );

  const bundleTrack = useMemo(() => {
    const blob = logs.join('\n');
    const n = ALL_RUN_STEPS.length;
    const stepDone = (i) => {
      if (i === 0) return locked;
      if (i < 5) {
        if (tbeReport) return true;
        if (!locked || genPhase !== 'tbe') return false;
        let max = 0;
        for (let j = 1; j < 5; j++) {
          const r = ALL_RUN_STEPS[j].re;
          if (r?.test(blob)) max = j;
        }
        return max >= i;
      }
      if (tqReport || tqSkipped) return true;
      if (!tbeReport) return false;
      if (genPhase !== 'tq') return false;
      let max = 4;
      for (let j = 5; j < n; j++) {
        const r = ALL_RUN_STEPS[j].re;
        if (r?.test(blob)) max = j;
      }
      return max >= i;
    };
    const shipped = Boolean(tqReport || (tqSkipped && tbeReport));
    let activeIdx = -1;
    if (!shipped) {
      activeIdx = ALL_RUN_STEPS.findIndex((_, i) => !stepDone(i));
      if (activeIdx < 0) activeIdx = n - 1;
    }
    return { stepDone, activeIdx, locked, shipped };
  }, [resolvedDocumentType, mainDocuments.length, fileValidationMessage, logs, tbeReport, tqReport, tqSkipped, genPhase]);

  const progressUi = useMemo(() => {
    const n = ALL_RUN_STEPS.length;
    let completed = 0;
    for (let i = 0; i < n; i += 1) {
      if (bundleTrack.stepDone(i)) completed += 1;
    }
    const pct = n ? Math.round((completed / n) * 100) : 0;
    const { activeIdx, shipped } = bundleTrack;
    const current = activeIdx >= 0 && activeIdx < n ? ALL_RUN_STEPS[activeIdx] : null;

    let statusLine = 'Choose package type and attach one primary bid package file (drag-and-drop or browse) to unlock the run.';
    if (shipped) {
      statusLine = tqReport
        ? 'All steps complete — TBE evaluation and TQ bundle are ready.'
        : 'Run finished — TBE report is your deliverable (TQ skipped).';
    } else if (isGenerating && genPhase === 'tbe') {
      statusLine = current
        ? `Phase 1 in progress — ${current.label}.`
        : 'Phase 1 in progress — generating TBE…';
    } else if (isGenerating && genPhase === 'tq') {
      statusLine = current
        ? `Phase 2 in progress — ${current.label}.`
        : 'Phase 2 in progress — generating TQ…';
    } else if (tbeReport && !tqReport && !tqSkipped) {
      statusLine = 'TBE complete. Run phase 2 (TQ) or skip to close the bundle.';
    } else if (locked && !tbeReport) {
      statusLine = 'Package locked — run TBE when you are ready.';
    }

    return { completed, pct, n, statusLine, current, activeIdx };
  }, [bundleTrack, isGenerating, genPhase, tbeReport, tqReport, tqSkipped, locked]);

  const pushLog = useCallback((line) => {
    setLogs((prev) => [...prev, line]);
  }, []);

  useEffect(() => {
    if (!activityRef.current) return;
    activityRef.current.scrollTop = activityRef.current.scrollHeight;
  }, [logs]);

  const mergePrimaryFiles = useCallback(
    (incomingList) => {
      setError('');
      setFileValidationMessage('');
      const raw = incomingList?.length ? [...incomingList] : [];
      const picked = filterPrimaryExtensionFiles(raw);
      if (raw.length && !picked.length) {
        toast.error('Only PDF, DOCX, TXT, CSV, or MD files can be used as primary uploads.', {
          id: 'tbe-primary-file-type',
          duration: 7000,
        });
        if (primaryFileRef.current) primaryFileRef.current.value = '';
        return;
      }
      if (!picked.length) {
        setMainDocuments([]);
        setSupportDocuments([]);
        if (primaryFileRef.current) primaryFileRef.current.value = '';
        return;
      }
      if (!documentType) {
        setFileValidationMessage(
          'Select a package type first, then upload the primary document that matches that package.',
        );
        if (primaryFileRef.current) primaryFileRef.current.value = '';
        return;
      }

      setSupportDocuments([]);
      const first = picked[0];
      if (picked.length > 1) {
        toast.error('Only one primary file is accepted. Using the first valid file you selected.', {
          id: 'tbe-primary-one',
          duration: 7000,
        });
      }
      setMainDocuments([first]);
      if (primaryFileRef.current) primaryFileRef.current.value = '';
    },
    [documentType],
  );

  const appendReferenceFiles = useCallback((incomingList) => {
    const raw = incomingList?.length ? [...incomingList] : [];
    const picked = filterPrimaryExtensionFiles(raw);
    if (raw.length && !picked.length) {
      toast.error('Only PDF, DOCX, TXT, CSV, or MD files can be used as reference uploads.', {
        id: 'tbe-ref-file-type',
        duration: 7000,
      });
      if (supportFileRef.current) supportFileRef.current.value = '';
      return;
    }
    if (!picked.length) return;
    setSupportDocuments((prev) => {
      const seen = new Set(prev.map(supportFileKey));
      const merged = [...prev];
      for (const f of picked) {
        const k = supportFileKey(f);
        if (seen.has(k)) continue;
        seen.add(k);
        merged.push(f);
      }
      if (merged.length > MAX_REFERENCE_FILES) {
        toast.error(`You can attach at most ${MAX_REFERENCE_FILES} reference files.`, {
          id: 'tbe-ref-cap',
          duration: 7000,
        });
        return merged.slice(0, MAX_REFERENCE_FILES);
      }
      return merged;
    });
    if (supportFileRef.current) supportFileRef.current.value = '';
  }, []);

  const removeReferenceAt = useCallback((index) => {
    setSupportDocuments((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const removePrimaryAt = useCallback((index) => {
    setMainDocuments((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearPrimaryFiles = useCallback(() => {
    setMainDocuments([]);
    setSupportDocuments([]);
    setFileValidationMessage('');
    if (primaryFileRef.current) primaryFileRef.current.value = '';
  }, []);

  useEffect(() => {
    const n = mainDocuments.length;
    if (n === 0) {
      prevPrimaryCountRef.current = 0;
      return;
    }
    if (prevPrimaryCountRef.current === 0 && n > 0) {
      setSupportDocuments([]);
      setIsSupportModalOpen(true);
    }
    prevPrimaryCountRef.current = n;
  }, [mainDocuments.length]);

  useEffect(() => {
    if (!mainDocuments.length || !documentType) {
      setFileValidationMessage('');
      return undefined;
    }
    let cancelled = false;
    setIsValidatingPrimaryFile(true);
    (async () => {
      try {
        const result = await validateTbePrimaryDocumentBundle({
          documentType,
          files: mainDocuments,
          documentTypes,
        });
        if (cancelled) return;
        setFileValidationMessage(result.ok ? '' : result.message);
      } catch {
        if (!cancelled) {
          setFileValidationMessage(
            'Could not re-check the primary files after your change. Try re-uploading or adjusting package type.',
          );
        }
      } finally {
        if (!cancelled) setIsValidatingPrimaryFile(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [documentType, primaryBundleSig, documentTypes]);

  useEffect(() => {
    if (!fileValidationMessage) return;
    toast.error(fileValidationMessage, {
      id: 'tbe-primary-file-validation',
      duration: 9000,
    });
  }, [fileValidationMessage]);

  const handleStartOver = () => {
    setTbeReport(null);
    setTqReport(null);
    setTqSkipped(false);
    setGenPhase(null);
    setError('');
    setFileValidationMessage('');
    setMainDocuments([]);
    setSupportDocuments([]);
    prevPrimaryCountRef.current = 0;
    setLogs(initialLogs.length ? initialLogs : ['Ready.']);
  };

  const runTbe = async () => {
    if (!canRunTbe) return;
    setIsGenerating(true);
    setGenPhase('tbe');
    setError('');
    setTbeReport(null);
    setTqReport(null);
    setTqSkipped(false);
    setLogs(['Phase 1 — TBE: extracting and evaluating…']);

    try {
      let receivedReport = null;
      await generateProcessReportStream(
        {
          documentType: resolvedDocumentType,
          mainDocument: mainDocuments,
          supportDocuments,
          reportCategory,
          workflow: 'tbe',
        },
        {
          onLog: (line) => {
            if (line) pushLog(line);
          },
          onReport: (nextReport) => {
            receivedReport = nextReport;
            setTbeReport(nextReport);
          },
          onError: (message) => {
            throw new Error(message || 'Failed to generate report.');
          },
        },
      );
      if (!receivedReport) {
        throw new Error('Report generation completed without report data.');
      }
      pushLog(`TBE phase complete. Report ID: ${receivedReport.id}`);
      pushLog('Review the TBE output, then run TQ (phase 2) or skip.');
    } catch (err) {
      const details = err?.response?.data?.details || err?.response?.data?.error || err?.message;
      const message = details || 'Failed to generate report.';
      setError(message);
      pushLog(`Error: ${message}`);
    } finally {
      setIsGenerating(false);
      setGenPhase(null);
    }
  };

  const runTq = async () => {
    if (!canRunTq || !tbeReport?.report_markdown) return;
    setIsGenerating(true);
    setGenPhase('tq');
    setError('');
    setTqReport(null);
    setLogs(['Phase 2 — TQ: building vendor queries from TBE output…']);

    try {
      let receivedReport = null;
      await generateProcessReportStream(
        {
          documentType: resolvedDocumentType,
          mainDocument: mainDocuments,
          supportDocuments,
          reportCategory,
          workflow: 'tq',
          tbePriorMarkdown: tbeReport.report_markdown,
        },
        {
          onLog: (line) => {
            if (line) pushLog(line);
          },
          onReport: (nextReport) => {
            receivedReport = nextReport;
            setTqReport(nextReport);
          },
          onError: (message) => {
            throw new Error(message || 'Failed to generate report.');
          },
        },
      );
      if (!receivedReport) {
        throw new Error('Report generation completed without report data.');
      }
      pushLog(`TQ phase complete. Report ID: ${receivedReport.id}`);
      setReportModalTab('tq');
    } catch (err) {
      const details = err?.response?.data?.details || err?.response?.data?.error || err?.message;
      const message = details || 'Failed to generate report.';
      setError(message);
      pushLog(`Error: ${message}`);
    } finally {
      setIsGenerating(false);
      setGenPhase(null);
    }
  };

  const skipTq = () => {
    setTqSkipped(true);
    pushLog('TQ phase skipped. Final deliverable is the TBE report only.');
  };

  const handleSupportModalContinue = useCallback(async () => {
    if (!supportDocuments.length) {
      setIsSupportModalOpen(false);
      return;
    }
    setIsValidatingSupportFile(true);
    try {
      for (const file of supportDocuments) {
        const result = await validateTbeReferenceEngineering(file);
        if (!result.ok) {
          toast.error(`${file.name}: ${result.message}`, {
            id: 'tbe-reference-file-validation',
            duration: 9000,
          });
          return;
        }
      }
      setIsSupportModalOpen(false);
    } finally {
      setIsValidatingSupportFile(false);
    }
  }, [supportDocuments]);

  const activeModalReport = reportModalTab === 'tq' && tqReport ? tqReport : tbeReport;

  const handlePrintReport = async () => {
    const r = activeModalReport;
    if (!r?.id) return;
    setError('');
    try {
      await printProcessReportPdf(r.id);
    } catch (err) {
      const details = err?.response?.data?.details || err?.response?.data?.error || err?.message;
      setError(details || 'Failed to open print dialog.');
    }
  };

  const handlePreviewRefresh = async () => {
    const r = activeModalReport;
    if (!r?.id) return;
    try {
      setError('');
      pushLog(`Opening report #${r.id}…`);
      const latest = await fetchProcessReport(r.id);
      if (reportModalTab === 'tq') setTqReport(latest);
      else setTbeReport(latest);
      pushLog('Report loaded.');
    } catch (err) {
      const details = err?.response?.data?.details || err?.response?.data?.error || err?.message;
      const message = details || 'Failed to load preview.';
      setError(message);
      pushLog(`Error: ${message}`);
    }
  };

  useEffect(() => {
    let active = true;
    if (!mainDocuments.length) {
      setMainDocumentPageCount(null);
      setIsPageCountLoading(false);
      return () => {
        active = false;
      };
    }
    const hasPdf = mainDocuments.some((f) => f.name?.toLowerCase().endsWith('.pdf'));
    setMainDocumentPageCount(null);
    setIsPageCountLoading(hasPdf);
    if (!hasPdf) {
      setMainDocumentPageCount(null);
      setIsPageCountLoading(false);
      return () => {
        active = false;
      };
    }
    (async () => {
      let sum = 0;
      for (const f of mainDocuments) {
        if (!f.name?.toLowerCase().endsWith('.pdf')) continue;
        const n = await getPdfPageCount(f);
        if (typeof n === 'number' && !Number.isNaN(n)) sum += n;
        if (!active) return;
      }
      if (!active) return;
      setMainDocumentPageCount(sum > 0 ? sum : null);
      setIsPageCountLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [mainDocuments]);

  useEffect(() => {
    if (!isReportModalOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsReportModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isReportModalOpen]);

  useEffect(() => {
    if (!tbeReport && !tqReport) setIsReportModalOpen(false);
  }, [tbeReport, tqReport]);

  const onPrimaryDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragPrimary(false);
    const list = e.dataTransfer.files;
    if (list?.length) mergePrimaryFiles(list);
  };

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-lg dark:border-zinc-700 dark:bg-zinc-950">
        <div className="border-b border-stone-100 px-6 py-6 dark:border-zinc-800 sm:px-8 sm:py-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50 sm:text-3xl">{pageTitle}</h2>
              {introLead || (introBullets && introBullets.length > 0) ? (
                <div className="mt-3 max-w-2xl rounded-xl border border-stone-200/90 bg-gradient-to-br from-stone-50/95 via-white to-violet-50/40 px-5 py-4 shadow-sm dark:border-zinc-700 dark:from-zinc-900/80 dark:via-zinc-950 dark:to-violet-950/20">
                  {introLead ? (
                    <p className="text-base font-semibold leading-snug text-stone-800 dark:text-stone-100">{introLead}</p>
                  ) : null}
                  {introBullets && introBullets.length > 0 ? (
                    <ul className={`space-y-2 ${introLead ? 'mt-3' : ''}`}>
                      {introBullets.map((line) => (
                        <li key={line} className="flex gap-2 text-sm leading-snug text-stone-600 dark:text-zinc-400">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-hidden
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ) : pageDescription ? (
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-stone-600 dark:text-zinc-400">{pageDescription}</p>
              ) : null}
            </div>
            {tqReport ? (
              <span className="shrink-0 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                TQ complete
              </span>
            ) : tbeReport ? (
              <span className="shrink-0 rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-900 dark:text-amber-200">
                TBE complete
              </span>
            ) : null}
          </div>
        </div>

        <div
          className="border-b border-stone-200 bg-gradient-to-br from-stone-50 via-white to-amber-50/30 px-4 py-5 dark:border-zinc-800 dark:from-zinc-950 dark:via-zinc-950 dark:to-amber-950/25 sm:px-7 sm:py-6"
          aria-label="AI-based TBE / TQ system workflow progress"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-stone-500 dark:text-zinc-500">
                  System workflow
                </p>
                <span className="rounded-md border border-stone-200/90 bg-white/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900/90 dark:border-zinc-600 dark:bg-zinc-900/80 dark:text-amber-200/90">
                  AI-based TBE / TQ
                </span>
              </div>
              <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                {progressUi.statusLine}
              </p>
            </div>
            <div
              className="flex shrink-0 flex-col items-end rounded-xl border border-stone-200/80 bg-white/70 px-3 py-2 text-right dark:border-zinc-700 dark:bg-zinc-900/60"
              role="status"
              aria-live="polite"
            >
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 dark:text-zinc-500">
                Progress
              </span>
              <span className="text-2xl font-black tabular-nums tracking-tight text-stone-900 dark:text-stone-50">
                {progressUi.pct}
                <span className="text-base font-bold text-stone-500 dark:text-zinc-500">%</span>
              </span>
              <span className="text-[10px] font-medium text-stone-500 dark:text-zinc-500">
                {progressUi.completed}/{progressUi.n} steps
              </span>
            </div>
          </div>

          <div
            className="mt-4 flex gap-1 sm:gap-1.5"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={progressUi.n}
            aria-valuenow={progressUi.completed}
            aria-label={`${progressUi.completed} of ${progressUi.n} steps complete`}
          >
            {ALL_RUN_STEPS.map((_, i) => {
              const done = bundleTrack.stepDone(i);
              const active = !bundleTrack.shipped && bundleTrack.activeIdx === i;
              return (
                <div
                  key={ALL_RUN_STEPS[i].key}
                  className="h-2 min-w-[6px] flex-1 overflow-hidden rounded-full bg-stone-200/90 dark:bg-zinc-800"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                      done
                        ? 'w-full bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-sm shadow-emerald-900/20'
                        : active && isGenerating
                          ? 'w-full bg-gradient-to-r from-amber-500 to-orange-500 motion-safe:animate-pulse'
                          : active
                            ? 'w-3/5 bg-amber-400/80 dark:bg-amber-500/70'
                            : 'w-0 bg-transparent'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-4">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-amber-200/90 bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-100">
                Steps 1–5 · Evaluation
              </span>
              <span className="rounded-md border border-emerald-200/90 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100">
                Steps 6–8 · TQ & ranking
              </span>
            </div>
            <div
              className="relative grid w-full grid-cols-4 gap-1 sm:grid-cols-8 sm:gap-1.5"
              role="list"
              aria-label="AI-based TBE / TQ system workflow steps"
            >
              <div
                className="pointer-events-none absolute inset-x-0 top-[3rem] hidden h-0.5 rounded-full bg-gradient-to-r from-blue-300 via-amber-300 to-green-400 opacity-40 sm:block dark:from-blue-700 dark:via-amber-700 dark:to-green-600"
                aria-hidden
              />
            {ALL_RUN_STEPS.map((s, i) => {
              const done = bundleTrack.stepDone(i);
              const active = !bundleTrack.shipped && bundleTrack.activeIdx === i;
              const isPhase2Start = i === TBE_PHASE1_STEPS.length;

              return (
                <div
                  key={s.key}
                  className={`min-w-0 ${isPhase2Start ? 'border-l border-stone-300/90 pl-0.5 sm:pl-1 dark:border-zinc-600' : ''}`}
                  role="listitem"
                >
                  <BundleWorkflowStepCard
                    step={s}
                    index={i}
                    total={ALL_RUN_STEPS.length}
                    done={done}
                    active={active}
                    isGenerating={isGenerating}
                  />
                </div>
              );
            })}
          </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,26rem)] lg:items-start xl:grid-cols-[minmax(0,1fr)_minmax(22rem,28rem)]">
            <div className="min-w-0 space-y-6">
            <div>
              <label
                htmlFor="tbe-doc-type"
                className="mb-2.5 block text-base font-semibold text-stone-800 dark:text-stone-200"
              >
                {documentTypeFieldLabel}
              </label>
              <select
                id="tbe-doc-type"
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full appearance-none rounded-xl border-2 border-stone-200 bg-stone-50/80 px-4 py-3.5 text-base font-medium text-stone-900 shadow-sm outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-600/20 dark:border-zinc-600 dark:bg-zinc-900 dark:text-stone-100 dark:focus:border-amber-500 sm:py-4"
              >
                <option value="">Select…</option>
                {documentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
              <div>
                <p className="mb-2.5 text-sm font-bold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-500">
                  Primary
                </p>
                <label
                  htmlFor="tbe-primary-file"
                  onDragEnter={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragPrimary(true);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragPrimary(true);
                  }}
                  onDragLeave={() => setDragPrimary(false)}
                  onDrop={onPrimaryDrop}
                  className={`flex min-h-[12.5rem] cursor-pointer flex-col justify-center rounded-2xl border-2 border-dashed px-5 py-6 text-center transition sm:min-h-[14rem] ${
                    isValidatingPrimaryFile ? 'pointer-events-none opacity-60' : ''
                  } ${
                    dragPrimary
                      ? 'border-amber-500 bg-amber-50/80 dark:border-amber-400 dark:bg-amber-950/40'
                      : 'border-stone-300 bg-stone-50/60 hover:border-amber-400/70 dark:border-zinc-600 dark:bg-zinc-900/50'
                  }`}
                >
                  <Paperclip className="mx-auto mb-3 h-10 w-10 text-amber-700 dark:text-amber-400 sm:h-12 sm:w-12" aria-hidden />
                  <span className="text-base font-semibold text-stone-800 dark:text-stone-100">Primary file</span>
                  <span className="mt-2 text-sm text-stone-500 dark:text-zinc-500">
                    One file only · drag & drop or browse · PDF, DOCX, TXT, CSV, MD
                  </span>
                  <input
                    ref={primaryFileRef}
                    id="tbe-primary-file"
                    type="file"
                    accept=".pdf,.docx,.txt,.csv,.md"
                    className="sr-only"
                    disabled={isValidatingPrimaryFile}
                    onChange={(e) => {
                      const list = e.target.files;
                      if (list?.length) mergePrimaryFiles(list);
                      e.target.value = '';
                    }}
                  />
                  <span className="mt-4 inline-flex items-center justify-center rounded-lg bg-amber-700 px-5 py-3 text-sm font-bold uppercase tracking-wide text-white dark:bg-amber-600">
                    {isValidatingPrimaryFile ? 'Checking…' : 'Browse files'}
                  </span>
                </label>
                {mainDocuments.length > 0 ? (
                  <div className="mt-2 space-y-2">
                    <ul className="max-h-40 space-y-2 overflow-y-auto text-left text-sm sm:max-h-44">
                      {mainDocuments.map((f, i) => (
                        <li
                          key={primaryFileKey(f)}
                          className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-white px-2 py-1.5 dark:border-zinc-600 dark:bg-zinc-900/80"
                        >
                          <span className="min-w-0 flex-1 truncate font-medium text-stone-800 dark:text-amber-200/90" title={f.name}>
                            {f.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removePrimaryAt(i)}
                            className="shrink-0 rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-stone-200"
                          >
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-stone-500 dark:text-zinc-400">
                      {primaryTotalBytes > 0 ? `${(primaryTotalBytes / (1024 * 1024)).toFixed(2)} MB` : ''}
                      {isPageCountLoading
                        ? `${primaryTotalBytes > 0 ? ' · ' : ''}counting PDF pages…`
                        : mainDocumentPageCount != null && pdfFileCount > 0
                          ? `${primaryTotalBytes > 0 ? ' · ' : ''}${mainDocumentPageCount} pp.`
                          : ''}
                    </p>
                    <button
                      type="button"
                      onClick={clearPrimaryFiles}
                      className="text-[11px] font-semibold text-amber-800 underline-offset-2 hover:underline dark:text-amber-300/90"
                    >
                      Remove primary file
                    </button>
                  </div>
                ) : null}
                {isValidatingPrimaryFile && mainDocuments.length === 0 ? (
                  <p className="mt-2 text-xs text-stone-500 dark:text-zinc-400">Validating file against package type…</p>
                ) : null}
              </div>

              <div>
                <p className="mb-2.5 text-sm font-bold uppercase tracking-[0.12em] text-stone-500 dark:text-zinc-500">
                  Reference (optional)
                </p>
                <div className="flex min-h-[12.5rem] flex-col justify-between rounded-2xl border border-stone-200 bg-white px-5 py-5 dark:border-zinc-700 dark:bg-zinc-900/60 sm:min-h-[14rem]">
                  <div className="max-h-44 min-h-[4rem] space-y-2 overflow-y-auto text-left sm:max-h-52">
                    {supportDocuments.length > 0 ? (
                      supportDocuments.map((f, i) => (
                        <div
                          key={supportFileKey(f)}
                          className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-50/80 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-900/60"
                        >
                          <span className="min-w-0 flex-1 truncate font-medium text-stone-800 dark:text-stone-200" title={f.name}>
                            {f.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeReferenceAt(i)}
                            className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase text-stone-500 hover:bg-stone-200 dark:hover:bg-zinc-800"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm leading-relaxed text-stone-500 dark:text-zinc-400">
                        No reference files yet. Optional — add specs, addenda, prior correspondence, or other context (up to{' '}
                        {MAX_REFERENCE_FILES} files).
                      </p>
                    )}
                  </div>
                  <p className="mt-3 text-xs font-medium text-stone-500 dark:text-zinc-500 sm:text-sm">
                    {supportDocuments.length}/{MAX_REFERENCE_FILES} attached
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSupportModalOpen(true)}
                    className="mt-4 w-full rounded-lg border border-amber-700/40 bg-amber-50 py-3 text-base font-semibold text-amber-950 hover:bg-amber-100 dark:border-amber-600/40 dark:bg-amber-950/40 dark:text-amber-100 dark:hover:bg-amber-950/70"
                  >
                    {supportDocuments.length ? 'Manage references' : 'Attach'}
                  </button>
                </div>
              </div>
            </div>

            {error ? (
              <div className="flex items-start gap-2 rounded-xl border border-red-400/40 bg-red-50 p-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{error}</span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={runTbe}
              disabled={!canRunTbe}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-700 to-orange-700 px-5 py-4 text-base font-bold uppercase tracking-wide text-white shadow-lg shadow-amber-900/25 transition hover:from-amber-600 hover:to-orange-600 disabled:cursor-not-allowed disabled:opacity-45 dark:from-amber-600 dark:to-orange-600 sm:py-5 sm:text-lg"
            >
              {isGenerating && genPhase === 'tbe' ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin sm:h-7 sm:w-7" aria-hidden />
                  {generatingButtonLabel}
                </>
              ) : (
                generateButtonLabel
              )}
            </button>

            {tbeReport && !tqReport && !tqSkipped && !isGenerating ? (
              <div className="rounded-xl border border-amber-600/45 bg-amber-50/90 p-4 dark:border-amber-500/40 dark:bg-amber-950/35">
                <p className="text-sm font-bold text-stone-900 dark:text-stone-50">Phase 1 complete — TBE ready</p>
                <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                  Review the TBE report, then run phase 2 to generate vendor technical and commercial queries from this evaluation.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReportModalTab('tbe');
                      setIsReportModalOpen(true);
                    }}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-800 hover:bg-stone-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-stone-100 dark:hover:bg-zinc-800"
                  >
                    View TBE report
                  </button>
                  <button
                    type="button"
                    onClick={runTq}
                    disabled={!canRunTq}
                    className="rounded-lg bg-gradient-to-r from-amber-700 to-orange-700 px-3 py-2 text-sm font-bold text-white shadow-sm hover:from-amber-600 hover:to-orange-600 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Run TQ (phase 2)
                  </button>
                  <button
                    type="button"
                    onClick={skipTq}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                  >
                    Skip TQ
                  </button>
                </div>
              </div>
            ) : null}

            {tqReport && !isGenerating ? (
              <div className="rounded-xl border border-emerald-600/40 bg-emerald-50/70 p-4 dark:border-emerald-600/35 dark:bg-emerald-950/30">
                <p className="text-sm font-bold text-stone-900 dark:text-stone-50">Phase 2 complete</p>
                <p className="mt-1 text-xs text-stone-600 dark:text-zinc-400">Final package includes the TQ report. Use View report and select the TQ tab.</p>
                <button
                  type="button"
                  onClick={() => {
                    setReportModalTab('tq');
                    setIsReportModalOpen(true);
                  }}
                  className="mt-3 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-600 dark:bg-emerald-600"
                >
                  Open final (TQ) report
                </button>
              </div>
            ) : null}

            {tqSkipped && tbeReport && !tqReport ? (
              <p className="text-center text-xs text-stone-500 dark:text-zinc-500">TQ skipped — TBE report is your final deliverable for this run.</p>
            ) : null}

            {(tbeReport || tqReport) && !isGenerating ? (
              <button
                type="button"
                onClick={handleStartOver}
                className="w-full rounded-lg border border-stone-300 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                New package run
              </button>
            ) : null}

            {isGenerating && genPhase === 'tq' ? (
              <div className="flex items-center gap-2 rounded-lg border border-amber-300/80 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-950 dark:border-amber-600/50 dark:bg-amber-950/40 dark:text-amber-100">
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
                Phase 2 — generating TQ report…
              </div>
            ) : null}

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  if (tqReport) setReportModalTab('tq');
                  else setReportModalTab('tbe');
                  setIsReportModalOpen(true);
                }}
                disabled={!(tbeReport?.id || tqReport?.id) || isGenerating}
                className="min-h-[3.25rem] rounded-xl border-2 border-stone-200 bg-white py-3 text-base font-semibold text-stone-800 hover:border-amber-600/50 hover:bg-amber-50/50 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-600 dark:bg-zinc-900 dark:text-stone-100 dark:hover:border-amber-500/40 sm:min-h-[3.5rem]"
              >
                View report
              </button>
              <button
                type="button"
                onClick={handlePrintReport}
                disabled={!(tbeReport?.id || tqReport?.id) || isGenerating}
                className="inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-xl border-2 border-stone-800 bg-stone-900 py-3 text-base font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-500 dark:bg-zinc-800 dark:hover:bg-zinc-700 sm:min-h-[3.5rem]"
              >
                <Printer className="h-5 w-5" aria-hidden />
                Print PDF
              </button>
            </div>
            </div>

            <aside className="flex min-h-0 flex-col lg:sticky lg:top-4">
            <div className="flex min-h-[20rem] flex-1 flex-col rounded-2xl border border-stone-200 bg-gradient-to-b from-stone-50 to-white dark:border-zinc-700 dark:from-zinc-900 dark:to-zinc-950 lg:min-h-[26rem]">
              <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">Log</h3>
                <span className="rounded-md bg-stone-200/80 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-stone-700 dark:bg-zinc-800 dark:text-zinc-300">
                  {isGenerating ? 'Working' : tqReport || (tqSkipped && tbeReport) ? 'Done' : 'Standby'}
                </span>
              </div>
              <ul
                ref={activityRef}
                className="max-h-[min(36rem,65vh)] flex-1 space-y-2.5 overflow-y-auto px-5 py-4 text-base leading-relaxed lg:max-h-[min(48rem,78vh)]"
              >
                {logs.map((line, i) => (
                  <li
                    key={`${i}-${line.slice(0, 24)}`}
                    className="relative border-l-2 border-amber-400/60 pl-3 text-stone-700 dark:border-amber-500/50 dark:text-zinc-300"
                  >
                    <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-amber-500" aria-hidden />
                    <span className="leading-snug">{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        </div>
      </section>

      {primaryPreviewFile ? (
        <DocumentImageReaderSection
          mainDocument={primaryPreviewFile}
          logs={logs}
          isGenerating={isGenerating}
          workflow="tbe_tq"
        />
      ) : null}

      {isSupportModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setIsSupportModalOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="relative w-full max-w-lg rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl dark:border-zinc-600 dark:bg-zinc-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-stone-900 dark:text-white">Reference files (optional)</h3>
                {supportModalDescription ? (
                  <p className="mt-1 text-sm text-stone-600 dark:text-zinc-400">{supportModalDescription}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => setIsSupportModalOpen(false)}
                className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-zinc-800"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold text-stone-700 dark:text-zinc-300">
                Add files (PDF, DOCX, TXT, CSV, MD) — up to {MAX_REFERENCE_FILES}
              </label>
              <input
                ref={supportFileRef}
                type="file"
                multiple
                accept=".pdf,.docx,.txt,.csv,.md"
                onChange={(e) => {
                  const list = e.target.files;
                  if (list?.length) appendReferenceFiles(list);
                  e.target.value = '';
                }}
                className="block w-full text-sm text-stone-700 file:mr-4 file:rounded-lg file:border-0 file:bg-amber-700 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-amber-600 dark:text-zinc-300 dark:file:bg-amber-600"
              />
              {supportDocuments.length > 0 ? (
                <ul className="mt-3 max-h-40 space-y-1.5 overflow-y-auto text-left text-xs">
                  {supportDocuments.map((f, i) => (
                    <li
                      key={supportFileKey(f)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-50 px-2 py-1.5 dark:border-zinc-600 dark:bg-zinc-800/80"
                    >
                      <span className="min-w-0 flex-1 truncate text-stone-800 dark:text-stone-200" title={f.name}>
                        {f.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeReferenceAt(i)}
                        className="shrink-0 text-[10px] font-bold uppercase text-stone-500 hover:text-stone-800 dark:text-zinc-400"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-xs text-stone-500 dark:text-zinc-500">No files selected yet.</p>
              )}
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setSupportDocuments([]);
                  setIsSupportModalOpen(false);
                }}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={() => void handleSupportModalContinue()}
                disabled={isValidatingSupportFile}
                className="rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-amber-600"
              >
                {isValidatingSupportFile ? 'Checking…' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {isReportModalOpen && activeModalReport ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
          <button
            type="button"
            aria-label="Close report"
            onClick={() => setIsReportModalOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tbe-report-title"
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-950"
          >
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 dark:border-zinc-800">
              <div className="min-w-0">
                <h2 id="tbe-report-title" className="truncate text-base font-bold text-stone-900 dark:text-stone-50">
                  {reportModalTab === 'tq' && tqReport ? 'TQ report (phase 2)' : 'TBE report (phase 1)'}
                </h2>
                <p className="truncate text-xs text-stone-500 dark:text-zinc-400">
                  Report ID {activeModalReport.id} · Esc to close
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-stone-200 p-2 text-stone-600 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            {tbeReport && tqReport ? (
              <div className="flex gap-2 border-b border-stone-200 px-4 py-2 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setReportModalTab('tbe')}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    reportModalTab === 'tbe'
                      ? 'bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100'
                      : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  TBE (phase 1)
                </button>
                <button
                  type="button"
                  onClick={() => setReportModalTab('tq')}
                  className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                    reportModalTab === 'tq'
                      ? 'bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-100'
                      : 'text-stone-600 hover:bg-stone-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                  }`}
                >
                  TQ (phase 2)
                </button>
              </div>
            ) : null}
            <div className="min-h-0 flex-1 overflow-y-auto bg-stone-50 p-4 sm:p-6 dark:bg-zinc-950">
              <div className="space-y-4">
                <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <h3 className="mb-3 text-sm font-bold text-stone-900 dark:text-stone-100">File</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-stone-500 dark:text-zinc-500">Primary file(s)</span>
                      <span className="max-w-[65%] truncate text-right font-medium text-stone-900 dark:text-stone-100" title={mainDocuments.map((f) => f.name).join(', ')}>
                        {mainDocuments.length
                          ? mainDocuments.length === 1
                            ? mainDocuments[0].name
                            : `${mainDocuments.length} files`
                          : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-stone-500 dark:text-zinc-500">Package type</span>
                      <span className="font-medium text-stone-900 dark:text-stone-100">{resolvedDocumentType || '—'}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-stone-500 dark:text-zinc-500">Size (total)</span>
                      <span className="font-medium text-stone-900 dark:text-stone-100">
                        {mainDocuments.length ? `${(primaryTotalBytes / (1024 * 1024)).toFixed(2)} MB` : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-stone-500 dark:text-zinc-500">Pages (PDF)</span>
                      <span className="font-medium text-stone-900 dark:text-stone-100">
                        {isPageCountLoading ? 'Detecting…' : mainDocuments.length && pdfFileCount ? (mainDocumentPageCount ?? '—') : '—'}
                      </span>
                    </div>
                    {mainDocuments.length > 1 ? (
                      <ul className="mt-2 max-h-24 list-inside list-disc space-y-0.5 overflow-y-auto text-xs text-stone-600 dark:text-zinc-400">
                        {mainDocuments.map((f) => (
                          <li key={primaryFileKey(f)} className="truncate">
                            {f.name}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-stone-900 dark:text-stone-50">Output</h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        reportMarkdownAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-600 dark:bg-amber-600"
                    >
                      <FileText size={16} />
                      Jump to output
                    </button>
                    <button
                      type="button"
                      onClick={handlePreviewRefresh}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintReport}
                      disabled={!activeModalReport?.id}
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-800 px-3 py-2 text-xs font-semibold text-stone-900 hover:bg-stone-100 disabled:opacity-45 dark:border-zinc-500 dark:text-stone-100 dark:hover:bg-zinc-800"
                    >
                      <Printer size={14} />
                      Print PDF
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-600 dark:border-zinc-600 dark:text-zinc-400"
                    >
                      <Share2 size={14} />
                      Share
                    </button>
                  </div>
                </div>

                <div
                  ref={reportMarkdownAnchorRef}
                  className="scroll-mt-4 rounded-xl border border-stone-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <ReportMarkdownView markdown={activeModalReport.report_markdown} />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
