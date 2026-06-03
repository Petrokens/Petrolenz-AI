import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTbeTqShell } from '@/context/TbeTqShellContext';
import {
  fetchCrossDocDashboard,
  generateProcessReportStream,
  printProcessReportPdf,
} from '../../services/processReportService';
import { CROSS_DOC_DASHBOARD, CROSS_DOC_REPORTS } from '@/lib/dashboardPaths';
import ReportMarkdownView from '@/components/Common/ReportMarkdownView';
import { validateTbePrimaryDocumentBundle } from '../../utils/tbeUploadValidation';
import {
  collectFilesFromDataTransfer,
  dedupeFileList,
  walkDirectoryHandle,
} from '../../utils/collectDroppedFiles';
import { partitionPackageUpload } from '../../utils/partitionPackageUpload';
import TbeUploadedDocumentsPanel from '@/components/Dashboard/TbeUploadedDocumentsPanel';
import {
  CROSS_DOC_PACKAGE_UPLOAD_LABEL,
  CROSS_DOC_DEFAULT_WORKFLOW_DOCUMENT_TYPE,
  CROSS_DOC_MAX_PACKAGE_FILES,
} from '../../config/crossDocRequiredDocuments';
import { inferPackageFileTypesLabel } from '../../utils/inferPackageFileTypes';
import {
  AlertTriangle,
  BarChart3,
  Box,
  Building2,
  Check,
  ClipboardCheck,
  ClipboardList,
  Cog,
  FileQuestion,
  FileSpreadsheet,
  FileText,
  FilePenLine,
  FlaskConical,
  FolderOpen,
  Gauge,
  GitBranch,
  HardHat,
  Image,
  Loader2,
  MessageSquare,
  Paperclip,
  Printer,
  Scale,
  Search,
  Share2,
  Upload,
  UploadCloud,
  Wind,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';

function primaryFileKey(file) {
  const rel = file.webkitRelativePath || file.name;
  return `${rel}:${file.size}:${file.lastModified}`;
}

function displayFileName(file) {
  return file.webkitRelativePath || file.name;
}

function fileExtensionLabel(file) {
  const name = (file.name || '').trim();
  const dot = name.lastIndexOf('.');
  if (dot <= 0 || dot === name.length - 1) return '';
  return name.slice(dot).toLowerCase();
}

async function getPdfPageCount(file) {
  if (!file || !file.name?.toLowerCase().endsWith('.pdf')) return null;
  try {
    const { loadPdfJs } = await import('../../utils/pdfjsWorker');
    const pdfjsLib = await loadPdfJs();
    const data = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    return pdf.numPages || null;
  } catch {
    return null;
  }
}

/** Cross-Document Intelligence workflow — regexes match streaming log output. */
const CROSS_DOC_RUN_STEPS = [
  {
    key: 'package',
    label: CROSS_DOC_PACKAGE_UPLOAD_LABEL,
    detail: 'P&ID, line list, isos, I&C, MTO',
    re: null,
  },
  {
    key: 'reader',
    label: 'Document Reader',
    detail: 'PDF, Excel, DWG exports & OCR',
    re: /extract|OCR|pars|ingest|reading|scanned|machine\s*readable/i,
  },
  {
    key: 'entities',
    label: 'Entity Extraction',
    detail: 'Tags, sizes, specs, relationships',
    re: /entity|tag|line\s*list|equipment|instrument|extract/i,
  },
  {
    key: 'graph',
    label: 'Engineering Graph',
    detail: 'Cross-document links',
    re: /graph|relationship|link|connect|appear/i,
  },
  {
    key: 'validate',
    label: 'Validation Engine',
    detail: 'Consistency & revision checks',
    re: /validat|consisten|mismatch|matrix|SECTION 4/i,
  },
  {
    key: 'reason',
    label: 'AI Reasoning',
    detail: 'Coordination intelligence',
    re: /reason|judgment|interdisciplin|hidden\s*risk|SECTION 9/i,
  },
  {
    key: 'report',
    label: 'Coordination Report',
    detail: 'Mismatch & IDC support',
    re: /SECTION 10:|action\s*track|coordination\s*report/i,
  },
  {
    key: 'complete',
    label: 'Action Tracker',
    detail: 'Prioritized close-out',
    re: /persist|complete|Report ID|SECTION 12/i,
  },
];

const SUPPORTED_FORMATS = [
  { label: 'PDF', Icon: FileText, tone: 'text-red-600 bg-red-50 dark:bg-red-950/40 dark:text-red-300' },
  { label: 'Excel', Icon: FileSpreadsheet, tone: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300' },
  { label: 'DWG/DXF', Icon: GitBranch, tone: 'text-blue-700 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-300' },
  { label: '3D Model', Icon: Box, tone: 'text-violet-700 bg-violet-50 dark:bg-violet-950/40 dark:text-violet-300' },
  { label: 'Image (OCR)', Icon: Image, tone: 'text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300' },
  { label: 'Other', Icon: FileQuestion, tone: 'text-stone-600 bg-stone-100 dark:bg-zinc-800 dark:text-zinc-300' },
];

const DISCIPLINE_UPLOADS = [
  { id: 'process', name: 'Process', Icon: FlaskConical, tone: 'text-orange-600 bg-orange-50 dark:bg-orange-950/40 dark:text-orange-300', keys: ['process', 'pfd', 'pid', 'p&id'] },
  { id: 'piping', name: 'Piping', Icon: GitBranch, tone: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300', keys: ['piping', 'pipe', 'iso', 'isometric', 'line list'] },
  { id: 'mechanical', name: 'Mechanical', Icon: Cog, tone: 'text-blue-700 bg-blue-50 dark:bg-blue-950/40 dark:text-blue-300', keys: ['mechanical', 'equipment', 'pump', 'datasheet'] },
  { id: 'structural', name: 'Structural', Icon: Building2, tone: 'text-stone-700 bg-stone-100 dark:bg-zinc-800 dark:text-zinc-300', keys: ['structural', 'structure', 'steel'] },
  { id: 'electrical', name: 'Electrical', Icon: Zap, tone: 'text-yellow-700 bg-yellow-50 dark:bg-yellow-950/40 dark:text-yellow-300', keys: ['electrical', 'cable', 'mcc'] },
  { id: 'instrumentation', name: 'Instrumentation', Icon: Gauge, tone: 'text-teal-700 bg-teal-50 dark:bg-teal-950/40 dark:text-teal-300', keys: ['instrument', 'i&c', 'loop', 'io list'] },
  { id: 'civil', name: 'Civil', Icon: HardHat, tone: 'text-amber-800 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300', keys: ['civil', 'foundation'] },
  { id: 'hvac', name: 'HVAC', Icon: Wind, tone: 'text-sky-700 bg-sky-50 dark:bg-sky-950/40 dark:text-sky-300', keys: ['hvac', 'ventilation'] },
  { id: 'project-control', name: 'Project Control', Icon: ClipboardList, tone: 'text-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-300', keys: ['mto', 'bom', 'vendor', 'control'] },
];

function inferDisciplineIdFromFileName(name) {
  const lower = String(name || '').toLowerCase();
  const hit = DISCIPLINE_UPLOADS.find((d) => d.keys?.some((k) => lower.includes(k)));
  return hit?.id || null;
}

function formatProjectWhen(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

const ALL_RUN_STEPS = CROSS_DOC_RUN_STEPS;

const STEP_PRESENTATION = {
  package: {
    theme: 'blue',
    Icon: Upload,
    bullets: ['Multi-discipline package', 'P&ID, lists, isos, I&C', 'IDC / revision context'],
    footer: 'More interconnected documents increase detection power.',
  },
  reader: {
    theme: 'emerald',
    Icon: FileText,
    bullets: ['Text from PDF, Word, Excel', 'Tables, charts & figures', 'OCR for scanned documents'],
    footer: 'Raw data converted to machine readable format.',
  },
  entities: {
    theme: 'amber',
    Icon: ClipboardCheck,
    bullets: ['Equipment & line tags', 'Sizes, specs, ratings', 'Instrument & cable IDs'],
    footer: 'Entities linked for cross-document checks.',
  },
  graph: {
    theme: 'violet',
    Icon: Share2,
    bullets: ['Tag appears in which docs', 'Line ↔ iso ↔ MTO links', 'Orphan tag detection'],
    footer: 'Engineering knowledge graph built.',
  },
  validate: {
    theme: 'teal',
    Icon: Scale,
    bullets: ['Tag & size consistency', 'Spec & procurement alignment', 'Revision propagation'],
    footer: 'Consistency matrix populated.',
  },
  reason: {
    theme: 'rose',
    Icon: Search,
    bullets: ['Interdisciplinary impacts', 'Constructability & operability', 'Hidden coordination risks'],
    footer: 'Engineering judgment applied.',
  },
  report: {
    theme: 'indigo',
    Icon: FilePenLine,
    bullets: ['Mismatch report', 'IDC support themes', 'Discipline ownership'],
    footer: 'Coordination report drafted.',
  },
  complete: {
    theme: 'green',
    Icon: BarChart3,
    bullets: ['Prioritized actions', 'Before IDC / IFC targets', 'Saved to workspace'],
    footer: 'Action tracker ready for close-out.',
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

  const surfaceClass = done
    ? 'border-emerald-500/90 bg-emerald-50 shadow-sm shadow-emerald-900/10 dark:border-emerald-500/70 dark:bg-emerald-950/50'
    : active
      ? isGenerating
        ? 'border-amber-500 bg-amber-50 ring-2 ring-amber-400/40 dark:border-amber-400 dark:bg-amber-950/45 dark:ring-amber-500/30'
        : 'border-amber-400/90 bg-amber-50/80 ring-1 ring-amber-300/50 dark:border-amber-500/70 dark:bg-amber-950/35'
      : `border-stone-200/90 bg-white dark:border-zinc-700 dark:bg-zinc-900/90 ${theme.card}`;

  return (
    <article
      title={step.detail}
      aria-current={active ? 'step' : undefined}
      className={`relative flex h-full w-full min-w-0 flex-col overflow-hidden rounded-xl border shadow-sm transition-all duration-300 ${surfaceClass} ${
        done ? 'opacity-100' : active ? 'z-[1]' : 'opacity-65'
      }`}
    >
      <div className={`h-0.5 w-full ${done ? 'bg-emerald-500' : active ? 'bg-amber-500' : theme.rail}`} aria-hidden />
      <div className="flex flex-1 flex-col px-2 pb-2 pt-1.5">
        <div className="flex items-start justify-between gap-1">
          <span
            className={`inline-flex items-center rounded-md px-1.5 py-px text-[8px] font-bold uppercase tracking-wide ${
              done ? 'bg-emerald-600 text-white' : theme.badge
            }`}
          >
            {stepNum}
          </span>
          {done ? (
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-md bg-emerald-500 text-white" aria-label="Complete">
              <Check className="h-2.5 w-2.5" aria-hidden />
            </span>
          ) : active && isGenerating ? (
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-md bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
              <Loader2 className="h-2.5 w-2.5 animate-spin" aria-hidden />
            </span>
          ) : (
            <span className="text-[8px] font-semibold tabular-nums text-stone-400 dark:text-zinc-500">
              {stepNum}/{total}
            </span>
          )}
        </div>
        <div
          className={`mx-auto mt-1.5 flex h-7 w-7 items-center justify-center rounded-lg ${theme.iconWrap}`}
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
        <p className={`mt-1.5 line-clamp-2 rounded-lg px-1.5 py-1 text-center text-[7px] font-medium leading-snug sm:text-[8px] ${theme.footer}`}>
          {pres.footer}
        </p>
      </div>
    </article>
  );
}

/**
 * Cross-Document Intelligence runner: multi-document package upload and coordination report.
 */
export default function CrossDocRunner({
  requiredDocuments = [],
  pageTitle = 'Cross-Document Intelligence',
  pageDescription,
  /** Short product intro shown as a compact card (preferred over a long pageDescription). */
  introLead,
  introBullets,
  generateButtonLabel = 'Run cross-document intelligence',
  generatingButtonLabel = 'Analyzing package…',
  initialLogs = [],
  reportCategory = 'Cross-Document Intelligence',
}) {
  const navigate = useNavigate();
  const [mainDocuments, setMainDocuments] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [recentProjectsLoading, setRecentProjectsLoading] = useState(true);
  const [logs, setLogs] = useState(initialLogs);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genPhase, setGenPhase] = useState(null);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [mainDocumentPageCount, setMainDocumentPageCount] = useState(null);
  const [isPageCountLoading, setIsPageCountLoading] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [dragPrimary, setDragPrimary] = useState(false);
  const [fileValidationMessage, setFileValidationMessage] = useState('');
  const [isValidatingPrimaryFile, setIsValidatingPrimaryFile] = useState(false);
  const activityRef = useRef(null);
  const { registerShell } = useTbeTqShell();
  const reportMarkdownAnchorRef = useRef(null);
  const packageFileRef = useRef(null);
  const packageFolderRef = useRef(null);

  const resolvedDocumentType = useMemo(() => {
    const fromFiles = inferPackageFileTypesLabel(mainDocuments);
    return fromFiles || CROSS_DOC_DEFAULT_WORKFLOW_DOCUMENT_TYPE;
  }, [mainDocuments]);
  const locked = Boolean(mainDocuments.length > 0 && !fileValidationMessage);
  const canRun =
    mainDocuments.length >= 2 &&
    !fileValidationMessage &&
    !isValidatingPrimaryFile &&
    !isGenerating &&
    !report;

  const primaryBundleSig = useMemo(
    () => mainDocuments.map(primaryFileKey).join('|'),
    [mainDocuments],
  );

  const primaryTotalBytes = useMemo(
    () => mainDocuments.reduce((sum, f) => sum + (f.size || 0), 0),
    [mainDocuments],
  );

  const disciplineDocCounts = useMemo(() => {
    const counts = Object.fromEntries(DISCIPLINE_UPLOADS.map((d) => [d.id, 0]));
    for (const file of mainDocuments) {
      const id = inferDisciplineIdFromFileName(file.name);
      if (id) counts[id] += 1;
    }
    return counts;
  }, [mainDocuments]);

  const pdfFileCount = useMemo(
    () => mainDocuments.filter((f) => f.name?.toLowerCase().endsWith('.pdf')).length,
    [mainDocuments],
  );

  const bundleTrack = useMemo(() => {
    const blob = logs.join('\n');
    const n = ALL_RUN_STEPS.length;
    const stepDone = (i) => {
      if (i === 0) return locked;
      if (report) return true;
      if (!locked || !isGenerating) return false;
      let max = 0;
      for (let j = 1; j < n; j++) {
        const r = ALL_RUN_STEPS[j].re;
        if (r?.test(blob)) max = j;
      }
      return max >= i;
    };
    const shipped = Boolean(report);
    let activeIdx = -1;
    if (!shipped) {
      activeIdx = ALL_RUN_STEPS.findIndex((_, i) => !stepDone(i));
      if (activeIdx < 0) activeIdx = n - 1;
    }
    return { stepDone, activeIdx, locked, shipped };
  }, [mainDocuments.length, fileValidationMessage, logs, report, isGenerating, locked]);

  const progressUi = useMemo(() => {
    const n = ALL_RUN_STEPS.length;
    let completed = 0;
    for (let i = 0; i < n; i += 1) {
      if (bundleTrack.stepDone(i)) completed += 1;
    }
    const pct = n ? Math.round((completed / n) * 100) : 0;
    return { completed, pct, n };
  }, [bundleTrack]);

  const pushLog = useCallback((line) => {
    setLogs((prev) => [...prev, line]);
  }, []);

  const logStatus = useMemo(() => {
    if (isGenerating) return 'Working';
    if (report) return 'Done';
    return 'Standby';
  }, [isGenerating, report]);

  useEffect(() => {
    return registerShell({ logs, logStatus, activityRef });
  }, [registerShell, logs, logStatus]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const dash = await fetchCrossDocDashboard();
        if (active) setRecentProjects(dash.recentProjects || []);
      } catch {
        if (active) setRecentProjects([]);
      } finally {
        if (active) setRecentProjectsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [report]);

  useEffect(() => {
    if (!activityRef.current) return;
    activityRef.current.scrollTop = activityRef.current.scrollHeight;
  }, [logs]);

  const mergePackageFiles = useCallback((incomingList, { replace = false } = {}) => {
    setError('');
    setFileValidationMessage('');
    const picked = dedupeFileList(incomingList?.length ? [...incomingList] : []);
    if (!picked.length) {
      if (replace) setMainDocuments([]);
      if (packageFileRef.current) packageFileRef.current.value = '';
      if (packageFolderRef.current) packageFolderRef.current.value = '';
      return;
    }

    setMainDocuments((prev) => {
      const seen = new Set((replace ? [] : prev).map(primaryFileKey));
      const merged = replace ? [] : [...prev];
      for (const f of picked) {
        const k = primaryFileKey(f);
        if (seen.has(k)) continue;
        seen.add(k);
        merged.push(f);
      }
      if (merged.length > CROSS_DOC_MAX_PACKAGE_FILES) {
        toast.error(`You can attach at most ${CROSS_DOC_MAX_PACKAGE_FILES} files per package.`, {
          id: 'cross-doc-package-cap',
          duration: 7000,
        });
        return merged.slice(0, CROSS_DOC_MAX_PACKAGE_FILES);
      }
      return merged;
    });
    if (packageFileRef.current) packageFileRef.current.value = '';
    if (packageFolderRef.current) packageFolderRef.current.value = '';
  }, []);

  const removePrimaryAt = useCallback((index) => {
    setMainDocuments((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearPrimaryFiles = useCallback(() => {
    setMainDocuments([]);
    setFileValidationMessage('');
    if (packageFileRef.current) packageFileRef.current.value = '';
    if (packageFolderRef.current) packageFolderRef.current.value = '';
  }, []);

  useEffect(() => {
    if (!mainDocuments.length) {
      setFileValidationMessage('');
      return undefined;
    }
    let cancelled = false;
    setIsValidatingPrimaryFile(true);
    (async () => {
      try {
        const result = await validateTbePrimaryDocumentBundle({ files: mainDocuments });
        if (cancelled) return;
        setFileValidationMessage(result.ok ? '' : result.message);
      } catch {
        if (!cancelled) {
          setFileValidationMessage(
            'Could not validate the package files. Try re-uploading or use a different folder.',
          );
        }
      } finally {
        if (!cancelled) setIsValidatingPrimaryFile(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [primaryBundleSig]);

  useEffect(() => {
    if (!fileValidationMessage) return;
    toast.error(fileValidationMessage, {
      id: 'tbe-primary-file-validation',
      duration: 9000,
    });
  }, [fileValidationMessage]);

  const handleStartOver = () => {
    setReport(null);
    setGenPhase(null);
    setError('');
    setFileValidationMessage('');
    setMainDocuments([]);
    setLogs(initialLogs.length ? initialLogs : ['Ready.']);
  };

  const runEvaluation = async () => {
    if (!canRun) return;
    setIsGenerating(true);
    setGenPhase('cross_doc');
    setError('');
    setReport(null);
    setLogs(['Cross-Document Intelligence: extracting package and building coordination report…']);
    try {
      const uploadParts = partitionPackageUpload(mainDocuments);
      const receivedReport = await generateProcessReportStream(
        {
          documentType: resolvedDocumentType,
          mainDocument: uploadParts.mainDocument,
          supportDocuments: uploadParts.supportDocuments,
          reportCategory,
          workflow: 'cross_doc',
        },
        {
          onLog: (line) => { if (line) pushLog(line); },
          onReport: (nextReport) => { setReport(nextReport); },
          onError: (message) => { throw new Error(message || 'Failed to generate report.'); },
        },
      );
      pushLog(`Report complete. ID: ${receivedReport.id}`);
      navigate(CROSS_DOC_DASHBOARD);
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

  const handlePrintReport = async () => {
    const r = report;
    if (!r?.id) return;
    setError('');
    try {
      await printProcessReportPdf(r.id);
    } catch (err) {
      const details = err?.response?.data?.details || err?.response?.data?.error || err?.message;
      setError(details || 'Failed to open print dialog.');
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
    if (!report) setIsReportModalOpen(false);
  }, [report]);

  const onPackageDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragPrimary(false);
    const collected = await collectFilesFromDataTransfer(e.dataTransfer);
    if (collected.length) mergePackageFiles(collected, { replace: true });
  };

  const browseVendorPackage = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    packageFileRef.current?.click();
  }, []);

  const browseVendorFolder = useCallback(
    async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (typeof window.showDirectoryPicker === 'function') {
        try {
          const dir = await window.showDirectoryPicker({ mode: 'read' });
          const collected = await walkDirectoryHandle(dir);
          if (collected.length) mergePackageFiles(collected, { replace: true });
          return;
        } catch (err) {
          if (err?.name === 'AbortError') return;
        }
      }
      packageFolderRef.current?.click();
    },
    [mergePackageFiles],
  );

  const showAnalysisPanel = mainDocuments.length > 0 || isGenerating || Boolean(report);

  return (
    <div className="mx-auto w-full max-w-[min(100%,72rem)] space-y-8 pb-8">
      <section id="upload" className="overflow-hidden rounded-2xl border border-[#e5eaf2] bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 sm:p-8">
        <div
          role="group"
          aria-label="Upload engineering documents"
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
          onDrop={onPackageDrop}
          className={`flex min-h-[14rem] flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition sm:min-h-[16rem] ${
            isValidatingPrimaryFile ? 'pointer-events-none opacity-60' : ''
          } ${
            dragPrimary
              ? 'border-[#1a47b8] bg-[#eff6ff] dark:border-blue-400 dark:bg-blue-950/30'
              : 'border-[#c7d7f5] bg-[#f8fafc] dark:border-zinc-600 dark:bg-zinc-900/40'
          }`}
        >
          <UploadCloud className="mb-4 h-12 w-12 text-[#1a47b8] dark:text-blue-400" aria-hidden />
          <h2 className="text-lg font-bold text-[#0c2340] dark:text-zinc-50">Upload Engineering Documents</h2>
          <p className="mt-2 max-w-md text-sm text-[#5a6b7d] dark:text-zinc-400">
            Drag &amp; Drop files here or click to browse
          </p>
          {mainDocuments.length > 0 ? (
            <p className="mt-2 text-xs font-semibold text-[#1a47b8] dark:text-blue-300">
              {mainDocuments.length} file{mainDocuments.length === 1 ? '' : 's'} selected · {resolvedDocumentType}
            </p>
          ) : null}
          <input
            ref={packageFileRef}
            id="cross-doc-package-file"
            type="file"
            multiple
            className="sr-only"
            disabled={isValidatingPrimaryFile}
            onChange={(e) => {
              const list = e.target.files;
              if (list?.length) mergePackageFiles(list, { replace: true });
              e.target.value = '';
            }}
          />
          <input
            ref={packageFolderRef}
            type="file"
            multiple
            className="sr-only"
            disabled={isValidatingPrimaryFile}
            webkitdirectory=""
            directory=""
            onChange={(e) => {
              const list = e.target.files;
              if (list?.length) mergePackageFiles(list, { replace: true });
              e.target.value = '';
            }}
          />
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={isValidatingPrimaryFile}
              onClick={browseVendorPackage}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1a47b8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#153a9e] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <FolderOpen className="h-4 w-4" aria-hidden />
              {isValidatingPrimaryFile ? 'Checking…' : 'Browse Files'}
            </button>
            <button
              type="button"
              disabled={isValidatingPrimaryFile}
              onClick={browseVendorFolder}
              className="text-sm font-semibold text-[#1a47b8] underline-offset-2 hover:underline disabled:opacity-60 dark:text-blue-300"
            >
              Select folder
            </button>
          </div>
        </div>
        {isValidatingPrimaryFile && mainDocuments.length === 0 ? (
          <p className="mt-3 text-center text-xs text-[#5a6b7d] dark:text-zinc-400">Validating documents…</p>
        ) : null}
      </section>

      <section aria-label="Supported formats">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#7a8794] dark:text-zinc-500">
          Supported Formats
        </p>
        <div className="flex flex-wrap gap-2">
          {SUPPORTED_FORMATS.map(({ label, Icon, tone }) => (
            <div
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-[#e5eaf2] bg-white px-3 py-1.5 text-xs font-semibold text-[#0c2340] shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${tone}`}>
                <Icon className="h-3.5 w-3.5" aria-hidden />
              </span>
              {label}
            </div>
          ))}
        </div>
      </section>

      <section id="documents" aria-labelledby="discipline-upload-heading">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="discipline-upload-heading" className="text-base font-bold text-[#0c2340] dark:text-zinc-50">
            Upload by Discipline
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-3">
          {DISCIPLINE_UPLOADS.map(({ id, name, Icon, tone }) => (
            <article
              key={id}
              className="flex flex-col rounded-2xl border border-[#e5eaf2] bg-white p-4 shadow-sm transition hover:border-[#c7d7f5] hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600"
            >
              <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                <Icon className="h-4 w-4" aria-hidden />
              </span>
              <h3 className="mt-3 text-sm font-bold text-[#0c2340] dark:text-zinc-100">{name}</h3>
              <p className="mt-1 text-xs text-[#7a8794] dark:text-zinc-500">
                {disciplineDocCounts[id] ?? 0} Document{(disciplineDocCounts[id] ?? 0) === 1 ? '' : 's'}
              </p>
            </article>
          ))}
        </div>
      </section>

      {showAnalysisPanel ? (
        <section
          id="consistency"
          className="overflow-hidden rounded-2xl border border-[#e5eaf2] bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
          aria-label="Analysis workspace"
        >
          <div className="border-b border-[#e5eaf2] bg-[#f8fafc] px-5 py-3 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#7a8794] dark:text-zinc-500">
                Analysis workspace
              </p>
              <div
                className="flex items-center gap-2 rounded-xl border border-[#e5eaf2] bg-white px-3 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                role="status"
                aria-live="polite"
              >
                <span className="font-bold tabular-nums text-[#0c2340] dark:text-zinc-100">{progressUi.pct}%</span>
                <span className="text-[#7a8794] dark:text-zinc-500">
                  {progressUi.completed}/{progressUi.n} steps
                </span>
              </div>
            </div>
            <div className="mt-2 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={progressUi.n} aria-valuenow={progressUi.completed}>
              {ALL_RUN_STEPS.map((_, i) => {
                const done = bundleTrack.stepDone(i);
                const active = !bundleTrack.shipped && bundleTrack.activeIdx === i;
                return (
                  <div key={ALL_RUN_STEPS[i].key} className="h-1.5 min-w-[4px] flex-1 overflow-hidden rounded-full bg-[#e5eaf2] dark:bg-zinc-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        done
                          ? 'w-full bg-emerald-500'
                          : active && isGenerating
                            ? 'w-full bg-[#1a47b8] motion-safe:animate-pulse'
                            : active
                              ? 'w-3/5 bg-[#1a47b8]/70'
                              : 'w-0'
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid gap-1 border-b border-[#e5eaf2] p-3 dark:border-zinc-800 sm:grid-cols-4 lg:grid-cols-8">
            {ALL_RUN_STEPS.map((s, i) => {
              const done = bundleTrack.stepDone(i);
              const active = !bundleTrack.shipped && bundleTrack.activeIdx === i;
              return (
                <BundleWorkflowStepCard
                  key={s.key}
                  step={s}
                  index={i}
                  total={ALL_RUN_STEPS.length}
                  done={done}
                  active={active}
                  isGenerating={isGenerating}
                />
              );
            })}
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
              <TbeUploadedDocumentsPanel
                files={mainDocuments}
                requiredDocuments={requiredDocuments}
                onRemoveAt={removePrimaryAt}
                onClearAll={clearPrimaryFiles}
                primaryTotalBytes={primaryTotalBytes}
                isPageCountLoading={isPageCountLoading}
                mainDocumentPageCount={mainDocumentPageCount}
                pdfFileCount={pdfFileCount}
              />
            </div>

            {error ? (
              <div className="flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-50 p-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                <span>{error}</span>
              </div>
            ) : null}

            <button
              type="button"
              onClick={runEvaluation}
              disabled={!canRun}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1a47b8] px-5 py-4 text-base font-bold text-white shadow-lg shadow-blue-900/20 transition hover:bg-[#153a9e] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden />
                  {generatingButtonLabel}
                </>
              ) : (
                generateButtonLabel
              )}
            </button>

            {report && !isGenerating ? (
              <div className="rounded-2xl border border-emerald-600/40 bg-emerald-50/70 p-4 dark:border-emerald-600/35 dark:bg-emerald-950/30">
                <p className="text-sm font-bold text-[#0c2340] dark:text-zinc-50">Evaluation complete</p>
                <p className="mt-1 text-xs text-[#5a6b7d] dark:text-zinc-400">
                  Open the full-screen coordination report with mismatches and action tracker.
                </p>
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(true)}
                  className="mt-3 rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
                >
                  Open output report
                </button>
              </div>
            ) : null}

            {report && !isGenerating ? (
              <button
                type="button"
                onClick={handleStartOver}
                className="w-full rounded-xl border border-[#dbe4f0] py-2 text-sm font-semibold text-[#0c2340] hover:bg-[#f8fafc] dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                New package run
              </button>
            ) : null}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsReportModalOpen(true)}
                disabled={!report?.id || isGenerating}
                className="min-h-[3rem] rounded-2xl border border-[#e5eaf2] bg-white py-3 text-sm font-semibold text-[#0c2340] hover:border-[#1a47b8]/40 hover:bg-[#f0f5ff] disabled:cursor-not-allowed disabled:opacity-45 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              >
                View report
              </button>
              <button
                type="button"
                onClick={handlePrintReport}
                disabled={!report?.id || isGenerating}
                className="inline-flex min-h-[3rem] items-center justify-center gap-2 rounded-2xl bg-[#0c2340] py-3 text-sm font-semibold text-white hover:bg-[#14324d] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-800"
              >
                <Printer className="h-4 w-4" aria-hidden />
                Print PDF
              </button>
            </div>
          </div>
        </section>
      ) : null}

      <section className="overflow-hidden rounded-2xl border border-[#e5eaf2] bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between gap-3 border-b border-[#e5eaf2] px-5 py-4 dark:border-zinc-800">
          <h2 className="text-base font-bold text-[#0c2340] dark:text-zinc-50">Recent Projects</h2>
          <Link to={CROSS_DOC_REPORTS} className="text-xs font-semibold text-[#1a47b8] hover:underline dark:text-blue-300">
            View All Reports
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#e5eaf2] text-[11px] font-bold uppercase tracking-wide text-[#7a8794] dark:border-zinc-800 dark:text-zinc-500">
                <th className="px-5 py-3 font-bold">Project Name</th>
                <th className="px-5 py-3 font-bold">Client</th>
                <th className="px-5 py-3 font-bold">Stage</th>
                <th className="px-5 py-3 font-bold">Documents</th>
                <th className="px-5 py-3 font-bold">Last Activity</th>
                <th className="px-5 py-3 font-bold">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentProjectsLoading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-[#7a8794]">Loading scan history…</td>
                </tr>
              ) : recentProjects.length ? (
                recentProjects.map((project) => (
                  <tr key={project.id} className="border-b border-[#eef2f7] last:border-0 dark:border-zinc-800">
                    <td className="px-5 py-3 font-medium text-[#0c2340] dark:text-zinc-100">{project.name}</td>
                    <td className="px-5 py-3 text-[#5a6b7d] dark:text-zinc-400">{project.client}</td>
                    <td className="px-5 py-3">{project.stage}</td>
                    <td className="px-5 py-3 tabular-nums">{project.documents}</td>
                    <td className="px-5 py-3 tabular-nums text-[#7a8794]">{formatProjectWhen(project.lastActivity)}</td>
                    <td className="px-5 py-3">{project.status}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center">
                    <FolderOpen className="mx-auto mb-3 h-10 w-10 text-[#c7d7f5] dark:text-zinc-600" aria-hidden />
                    <p className="text-sm font-medium text-[#5a6b7d] dark:text-zinc-400">
                      No scans yet. Upload documents and run cross-document intelligence.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {isReportModalOpen && report ? (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-stone-900/60 p-4 backdrop-blur-sm dark:bg-black/70 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cross-doc-report-title"
        >
          <div className="mx-auto flex h-full w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-zinc-700 dark:bg-zinc-950">
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-stone-200 px-5 py-4 dark:border-zinc-800">
              <div className="min-w-0">
                <h2 id="cross-doc-report-title" className="truncate text-lg font-semibold text-stone-900 dark:text-stone-50">
                  Cross-Document Intelligence Report
                </h2>
                <p className="truncate text-xs text-stone-500 dark:text-zinc-400">Report ID {report.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
                aria-label="Close report"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
              <ReportMarkdownView markdown={report.report_markdown} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
