import { useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchProcessReport,
  generateProcessReportStream,
  printProcessReportPdf,
} from '../../services/processReportService';
import ReportMarkdownView from '../../components/Common/ReportMarkdownView';
import DocumentImageReaderSection from '../../components/Common/DocumentImageReaderSection';
import {
  inferDocumentTypeFromFile,
  inferDocumentTypeFromHaystack,
} from '../../utils/inferQaQcDocumentType';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  FileText,
  FileUp,
  Printer,
  Share2,
  UploadCloud,
  X,
} from 'lucide-react';

const DEFAULT_ENGINEERING_DOCUMENT_TYPES = [
  'Process Design Basis',
  'Process Flow Diagram (PFD)',
  'P&ID',
  'Heat and Material Balance',
  'Equipment Datasheet',
  'Line List',
  'Cause and Effect Matrix',
  'Control Philosophy',
  'Equipment List',
  'Process Design Calculations',
  'PSV / Relief and Blowdown Study',
  'Process Simulation Report',
  'Performance Test Procedure',
];

const DEFAULT_INITIAL_LOGS = [
  'Petrolenz Engine v4.2 Ready',
  'OCR scanner ready (PaddleOCR / Tesseract) for scanned PDFs, drawings, and images.',
  'Awaiting project document upload.',
];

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

export default function Process({
  pageTitle = 'Process Document QA/QC',
  pageDescription = 'Upload your engineering document and generate a structured QA/QC report.',
  documentTypes = DEFAULT_ENGINEERING_DOCUMENT_TYPES,
  initialLogs = DEFAULT_INITIAL_LOGS,
  // Optional override sent to the backend (e.g. 'hse', 'hvac') so the generated report header matches the discipline.
  reportCategory,
  showDocumentTypeSelector = true,
  // When the selector is hidden, this value is sent as documentType (e.g. General Discipline).
  implicitDocumentType = 'Engineering Document',
  generateButtonLabel = 'Start QA/QC Analysis',
  generatingButtonLabel = 'Generating QA/QC Report...',
  /** 'qaqc' | 'tbe_tq' selects backend prompt and report header */
  workflow = 'qaqc',
  /** Overrides the label above the document type selector (e.g. TBE workspace). */
  documentTypeFieldLabel = 'Engineering Document Type',
  /** Optional copy for the support-document modal subtitle. */
  supportModalDescription = 'Optional references to improve report quality.',
  /** When set, swaps blue “QA shell” styling for teal/slate procurement UI (TBE workspace). */
  workspaceSkin = 'default',
} = {}) {
  const procurement = workspaceSkin === 'procurement';
  const [documentType, setDocumentType] = useState('');
  const [documentTypeSource, setDocumentTypeSource] = useState('');
  const [isDetectingType, setIsDetectingType] = useState(false);
  const [isDocTypeOpen, setIsDocTypeOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [mainDocument, setMainDocument] = useState(null);
  const [supportDocument, setSupportDocument] = useState(null);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [supportModalSeenForMain, setSupportModalSeenForMain] = useState('');
  const [logs, setLogs] = useState(initialLogs);
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [mainDocumentPageCount, setMainDocumentPageCount] = useState(null);
  const [isPageCountLoading, setIsPageCountLoading] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const docTypeDropdownRef = useRef(null);
  const consoleBodyRef = useRef(null);
  const reportMarkdownAnchorRef = useRef(null);
  const inferSeqRef = useRef(0);
  const fileInputRef = useRef(null);

  const resolvedDocumentType = showDocumentTypeSelector ? documentType : implicitDocumentType;
  const canGenerate = Boolean(resolvedDocumentType && mainDocument && !isGenerating);
  const activeStep = report ? 4 : isGenerating ? 3 : mainDocument ? 2 : 1;
  const pushLog = (line) => {
    setLogs((prev) => [...prev, line]);
  };

  const terminalOutput = useMemo(() => logs.join('\n'), [logs]);

  const applyInferredDocumentType = (result, seq) => {
    if (seq !== inferSeqRef.current) return;
    setIsDetectingType(false);
    if (!showDocumentTypeSelector) return;
    if (!result?.type) {
      setDocumentTypeSource((prev) => (prev === 'detecting' ? '' : prev));
      return;
    }
    setDocumentType(result.type);
    setDocumentTypeSource('auto');
    const origin = result.source === 'document' ? 'document text' : 'file name';
    pushLog(`Detected document type: ${result.type} (${origin}).`);
  };

  const handleProjectDocumentChange = (file) => {
    const seq = ++inferSeqRef.current;
    setMainDocument(file || null);
    setSupportDocument(null);
    setError('');
    setIsDetectingType(false);

    if (!file) {
      setDocumentType('');
      setDocumentTypeSource('');
      return;
    }

    const key = file.name || '';
    if (key && key !== supportModalSeenForMain) {
      setSupportModalSeenForMain(key);
      setIsSupportModalOpen(true);
    }

    if (!showDocumentTypeSelector) return;

    const fromName = inferDocumentTypeFromHaystack(file.name, documentTypes);
    if (fromName) {
      applyInferredDocumentType({ type: fromName, source: 'filename' }, seq);
      return;
    }

    setIsDetectingType(true);
    setDocumentTypeSource('detecting');
    inferDocumentTypeFromFile(file, documentTypes)
      .then((result) => applyInferredDocumentType(result, seq))
      .catch(() => applyInferredDocumentType({ type: '', source: '' }, seq));
  };

  const handleDroppedProjectDocument = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) handleProjectDocumentChange(file);
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;

    setIsGenerating(true);
    setError('');
    setReport(null);
    setLogs(initialLogs);

    try {
      let receivedReport = null;
      await generateProcessReportStream(
        {
          documentType: resolvedDocumentType,
          mainDocument,
          supportDocument,
          reportCategory,
          workflow,
        },
        {
          onLog: (line) => {
            if (line) pushLog(line);
          },
          onReport: (nextReport) => {
            receivedReport = nextReport;
            setReport(nextReport);
          },
          onError: (message) => {
            throw new Error(message || 'Failed to generate report.');
          },
        },
      );

      if (!receivedReport) {
        throw new Error('Report generation completed without report data.');
      }
      pushLog(`Report generated successfully. Report ID: ${receivedReport.id}`);
    } catch (err) {
      const details = err?.response?.data?.details || err?.response?.data?.error || err?.message;
      const message = details || 'Failed to generate report.';
      setError(message);
      pushLog(`Error: ${message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handlePrintReport = async () => {
    if (!report?.id) return;
    setError('');
    try {
      await printProcessReportPdf(report.id);
    } catch (err) {
      const details = err?.response?.data?.details || err?.response?.data?.error || err?.message;
      setError(details || 'Failed to open print dialog.');
    }
  };

  const handlePreviewRefresh = async () => {
    if (!report?.id) return;
    try {
      setError('');
      pushLog(`Opening report #${report.id}...`);
      const latest = await fetchProcessReport(report.id);
      setReport(latest);
      pushLog('Report loaded.');
    } catch (err) {
      const details = err?.response?.data?.details || err?.response?.data?.error || err?.message;
      const message = details || 'Failed to load preview.';
      setError(message);
      pushLog(`Error: ${message}`);
    }
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!docTypeDropdownRef.current?.contains(event.target)) {
        setIsDocTypeOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!consoleBodyRef.current) return;
    consoleBodyRef.current.scrollTop = consoleBodyRef.current.scrollHeight;
  }, [terminalOutput]);

  useEffect(() => {
    let active = true;
    if (!mainDocument) {
      setMainDocumentPageCount(null);
      setIsPageCountLoading(false);
      return () => {
        active = false;
      };
    }

    setMainDocumentPageCount(null);
    setIsPageCountLoading(mainDocument.name?.toLowerCase().endsWith('.pdf'));

    (async () => {
      const pageCount = await getPdfPageCount(mainDocument);
      if (!active) return;
      setMainDocumentPageCount(pageCount);
      setIsPageCountLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [mainDocument]);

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

  return (
    <div
      className={
        procurement
          ? 'space-y-6 text-slate-800 dark:text-slate-200'
          : 'space-y-6 p-4 text-gray-800 dark:text-[#d6dcff] md:p-6'
      }
    >
      <div
        className={
          procurement
            ? 'rounded-2xl border border-teal-200/80 bg-white shadow-lg shadow-teal-900/5 dark:border-teal-800/40 dark:bg-[#0b1211] dark:shadow-black/30'
            : 'rounded-2xl border border-[#c4d2f0] bg-white shadow-lg shadow-blue-100/50 dark:border-dash-border dark:bg-dash-surface dark:shadow-black/30'
        }
      >
        <div
          className={
            procurement
              ? 'flex flex-wrap items-start justify-between gap-3 border-b border-teal-100 px-5 py-4 dark:border-teal-900/40'
              : 'flex flex-wrap items-start justify-between gap-3 border-b border-[#cfd9ee] px-5 py-4 dark:border-[#1d2750]'
          }
        >
          <div>
            <h1
              className={
                procurement
                  ? 'text-xl font-semibold tracking-tight text-teal-950 dark:text-teal-50 md:text-2xl'
                  : 'text-xl font-semibold text-[#0f1d44] dark:text-[#e9edff] md:text-2xl'
              }
            >
              {pageTitle}
            </h1>
            <p
              className={
                procurement
                  ? 'mt-1 text-sm text-teal-800/85 dark:text-teal-200/75'
                  : 'mt-1 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]'
              }
            >
              {pageDescription}
            </p>
          </div>
          {report ? (
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-300">
              Completed
            </span>
          ) : null}
        </div>

        <div className="px-5 py-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { id: 1, label: 'Upload Document', icon: UploadCloud },
              { id: 2, label: 'Processing', icon: FileSearch },
              { id: 3, label: 'Review Report', icon: FileUp },
              { id: 4, label: 'Complete', icon: CheckCircle2 },
            ].map((step) => {
              const done = activeStep > step.id;
              const active = activeStep === step.id;
              const Icon = step.icon;
              return (
                <div
                  key={step.id}
                  className={`rounded-xl border px-3 py-2 ${
                    done || active
                      ? procurement
                        ? 'border-teal-400/55 bg-teal-500/12 dark:border-teal-500/35 dark:bg-teal-950/40'
                        : 'border-blue-400/60 bg-blue-500/15'
                      : procurement
                        ? 'border-teal-200/90 bg-teal-50/60 dark:border-teal-900/50 dark:bg-[#0a1412]'
                        : 'border-[#c3d1ee] bg-[#f7faff] dark:border-[#2a3460] dark:bg-[#10193b]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        done || active
                          ? procurement
                            ? 'bg-teal-600 text-white dark:bg-teal-500'
                            : 'bg-blue-500 text-white'
                          : procurement
                            ? 'bg-teal-100 text-teal-900 dark:bg-[#132922] dark:text-teal-300'
                            : 'bg-[#e5ecff] text-[#5570aa] dark:bg-[#1c2548] dark:text-[#9aa8d6]'
                      }`}
                    >
                      {step.id}
                    </span>
                    <Icon
                      size={14}
                      className={
                        done || active
                          ? procurement
                            ? 'text-teal-600 dark:text-teal-300'
                            : 'text-blue-300'
                          : procurement
                            ? 'text-teal-700/70 dark:text-teal-400/70'
                            : 'text-[#6480bc] dark:text-[#7f8dbb]'
                      }
                    />
                    <span
                      className={
                        procurement
                          ? 'text-xs font-medium text-teal-950 dark:text-teal-100/90'
                          : 'text-xs font-medium text-[#415e99] dark:text-[#d2d9f8]'
                      }
                    >
                      {step.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div
          className={
            procurement
              ? 'col-span-12 space-y-5 rounded-2xl border border-teal-200/80 bg-white p-5 dark:border-teal-800/45 dark:bg-[#0b1211] lg:col-span-7'
              : 'col-span-12 space-y-5 rounded-2xl border border-[#c4d2f0] bg-white p-5 dark:border-dash-border dark:bg-dash-surface lg:col-span-7'
          }
        >
          {showDocumentTypeSelector ? (
            <div>
              <label
                className={
                  procurement
                    ? 'mb-2 block text-sm font-medium text-teal-900 dark:text-teal-200/90'
                    : 'mb-2 block text-sm font-medium text-[#3c5a95] dark:text-[#c9d3f8]'
                }
              >
                {documentTypeFieldLabel}
              </label>
              <div ref={docTypeDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsDocTypeOpen((prev) => !prev)}
                  className={
                    procurement
                      ? 'flex w-full items-center justify-between rounded-lg border border-teal-200/90 bg-teal-50/50 px-3 py-2 text-left text-sm text-teal-950 dark:border-teal-800/50 dark:bg-[#0a1412] dark:text-teal-50'
                      : 'flex w-full items-center justify-between rounded-lg border border-[#bdcceb] bg-[#f8fbff] px-3 py-2 text-left text-sm text-[#1f3569] dark:border-[#2b3766] dark:bg-[#111a3d] dark:text-[#e5eaff]'
                  }
                >
                  <span>
                    {isDetectingType
                      ? 'Detecting from file…'
                      : documentType || 'Select document type (or upload a file)'}
                  </span>
                  <ChevronDown
                    size={16}
                    className={
                      procurement ? 'text-teal-600/80 dark:text-teal-400/80' : 'text-[#6f88be] dark:text-[#8ea0d3]'
                    }
                  />
                </button>
                {isDocTypeOpen ? (
                  <div
                    className={
                      procurement
                        ? 'absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-teal-200/90 bg-white shadow-lg dark:border-teal-800/50 dark:bg-[#0a1412]'
                        : 'absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-[#bdcceb] bg-white shadow-lg dark:border-[#2b3766] dark:bg-[#111a3d]'
                    }
                  >
                    {documentTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setDocumentType(type);
                          setDocumentTypeSource('manual');
                          setIsDocTypeOpen(false);
                        }}
                        className={
                          documentType === type
                            ? procurement
                              ? 'w-full bg-teal-700 px-3 py-2 text-left text-sm text-white dark:bg-teal-600'
                              : 'w-full bg-[#1a2d68] px-3 py-2 text-left text-sm text-white'
                            : procurement
                              ? 'w-full px-3 py-2 text-left text-sm text-teal-950 hover:bg-teal-50 dark:text-teal-100 dark:hover:bg-[#132922]'
                              : 'w-full px-3 py-2 text-left text-sm text-[#29457b] hover:bg-[#e8f0ff] dark:text-[#d7dfff] dark:hover:bg-[#182553]'
                        }
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              {documentType && documentTypeSource === 'auto' ? (
                <p
                  className={
                    procurement
                      ? 'mt-1.5 text-xs text-teal-700/80 dark:text-teal-300/75'
                      : 'mt-1.5 text-xs text-[#5d7ab0] dark:text-[#93a4d4]'
                  }
                >
                  Auto-selected from the uploaded file. You can change it.
                </p>
              ) : !documentType ? (
                <p
                  className={
                    procurement
                      ? 'mt-1.5 text-xs text-teal-700/70 dark:text-teal-400/60'
                      : 'mt-1.5 text-xs text-[#6d86b8] dark:text-[#7f91c4]'
                  }
                >
                  Upload a file and we will pick the matching type automatically.
                </p>
              ) : null}
            </div>
          ) : null}

          <div
            onDragEnter={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragOver(true);
            }}
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setIsDragOver(true);
            }}
            onDragLeave={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (!e.currentTarget.contains(e.relatedTarget)) setIsDragOver(false);
            }}
            onDrop={handleDroppedProjectDocument}
            className={
              procurement
                ? `rounded-xl border border-dashed p-6 text-center dark:bg-[#0a1412] ${
                    isDragOver
                      ? 'border-teal-500 bg-teal-100/70 dark:border-teal-400 dark:bg-teal-950/50'
                      : 'border-teal-300/70 bg-teal-50/40 dark:border-teal-700/50'
                  }`
                : `rounded-xl border border-dashed p-6 text-center dark:bg-[#10193b] ${
                    isDragOver
                      ? 'border-blue-500 bg-blue-100/70 dark:border-blue-400 dark:bg-blue-950/40'
                      : 'border-[#b9cbed] bg-[#f6f9ff] dark:border-[#314073]'
                  }`
            }
          >
            <UploadCloud
              className={
                procurement
                  ? 'mx-auto mb-3 text-teal-600 dark:text-teal-400/90'
                  : 'mx-auto mb-3 text-[#6783bf] dark:text-[#7f95d8]'
              }
              size={34}
            />
            <p
              className={
                procurement
                  ? 'mb-3 text-sm text-teal-900 dark:text-teal-100/85'
                  : 'mb-3 text-sm text-[#385793] dark:text-[#d6defe]'
              }
            >
              Drag and drop your file here — type is selected automatically
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.csv,.md,.png,.jpg,.jpeg,.webp,.tif,.tiff"
              onChange={(e) => handleProjectDocumentChange(e.target.files?.[0] || null)}
              className={
                procurement
                  ? 'mx-auto block w-full max-w-xs text-xs text-teal-800/80 file:mr-3 file:rounded-md file:border-0 file:bg-teal-600 file:px-3 file:py-2 file:text-white hover:file:bg-teal-700 dark:text-teal-300/80 dark:file:bg-teal-500 dark:hover:file:bg-teal-400'
                  : 'mx-auto block w-full max-w-xs text-xs text-[#5c77af] dark:text-[#99a9da] file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-white hover:file:bg-blue-700'
              }
            />
            {mainDocument ? (
              <p className="mt-3 truncate text-xs text-emerald-600 dark:text-emerald-300">{mainDocument.name}</p>
            ) : null}
          </div>

          {mainDocument ? (
            <div
              className={
                procurement
                  ? 'flex items-center justify-between gap-3 rounded-lg border border-teal-200/80 bg-teal-50/35 px-3 py-2 dark:border-teal-800/45 dark:bg-[#0a1412]'
                  : 'flex items-center justify-between gap-3 rounded-lg border border-[#c3d1ee] bg-[#f7faff] px-3 py-2 dark:border-[#2b3766] dark:bg-[#10193b]'
              }
            >
              <div className="min-w-0">
                <div
                  className={
                    procurement
                      ? 'text-sm font-medium text-teal-950 dark:text-teal-50'
                      : 'text-sm font-medium text-[#1a3062] dark:text-[#e2e8ff]'
                  }
                >
                  Support Document
                </div>
                <div
                  className={
                    procurement
                      ? 'truncate text-xs text-teal-800/75 dark:text-teal-300/80'
                      : 'truncate text-xs text-[#647eb4] dark:text-[#92a1cf]'
                  }
                >
                  {supportDocument ? supportDocument.name : 'Not attached'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportModalOpen(true)}
                className={
                  procurement
                    ? 'shrink-0 rounded-lg border border-teal-400/50 px-3 py-2 text-sm font-medium text-teal-900 hover:bg-teal-100/60 dark:border-teal-600/50 dark:text-teal-100 dark:hover:bg-[#132922]'
                    : 'shrink-0 rounded-lg border border-[#9bb3e4] px-3 py-2 text-sm font-medium text-[#2e4f8f] hover:bg-[#e8f0ff] dark:border-[#3a497f] dark:text-[#d6defd] dark:hover:bg-[#192551]'
                }
              >
                {supportDocument ? 'Change' : 'Add'}
              </button>
            </div>
          ) : null}

          {error ? (
            <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-300">
              <AlertTriangle size={16} className="mt-0.5" />
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate}
              className={
                procurement
                  ? 'rounded-lg bg-teal-600 px-4 py-2 font-medium text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-teal-500 dark:hover:bg-teal-400'
                  : 'rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-dash-accent dark:hover:bg-dash-accent/90'
              }
            >
              {isGenerating ? generatingButtonLabel : generateButtonLabel}
            </button>
          </div>
        </div>

        <div
          className={
            procurement
              ? 'col-span-12 rounded-2xl border border-sky-900/40 bg-[#050a0e] p-4 shadow-inner shadow-black/40 dark:border-sky-800/35 lg:col-span-5'
              : 'col-span-12 rounded-2xl border border-[#c4d2f0] bg-[#0b1220] p-4 dark:border-dash-border dark:bg-dash-console lg:col-span-5'
          }
        >
          <div className="mb-2 flex items-center justify-between">
            <h2
              className={
                procurement ? 'font-semibold text-sky-300' : 'font-semibold text-dash-console-text'
              }
            >
              {procurement ? 'Run telemetry' : 'Processing Console'}
            </h2>
            <span
              className={
                procurement ? 'text-[11px] text-amber-200/85' : 'text-[11px] text-green-200/80'
              }
            >
              {isGenerating ? 'Running' : 'Idle'}
            </span>
          </div>
          <div
            ref={consoleBodyRef}
            className={
              procurement
                ? 'h-[320px] overflow-auto rounded-lg border border-sky-900/45 bg-[#020608] p-3 font-mono text-xs leading-6 text-sky-100/95'
                : 'h-[320px] overflow-auto rounded-lg border border-dash-border bg-dash-console p-3 font-mono text-xs leading-6 text-dash-console-text'
            }
          >
            <pre className="whitespace-pre-wrap break-words">
              {terminalOutput}
              <span
                className={
                  procurement
                    ? 'ml-0.5 inline-block h-4 w-2 animate-pulse bg-amber-300 align-middle'
                    : 'ml-0.5 inline-block h-4 w-2 animate-pulse bg-green-300 align-middle'
                }
              />
            </pre>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              disabled={!report?.id || isGenerating}
              className={
                procurement
                  ? 'rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800/80 disabled:cursor-not-allowed disabled:opacity-50'
                  : 'rounded-lg border border-gray-500 px-3 py-2 text-sm font-medium text-gray-200 hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50'
              }
            >
              Open Report
            </button>
            <button
              type="button"
              onClick={handlePrintReport}
              disabled={!report?.id || isGenerating}
              className={`rounded-lg border px-3 py-2 text-center text-sm font-medium inline-flex items-center justify-center gap-1 ${
                report?.id
                  ? procurement
                    ? 'border-amber-500/70 text-amber-200 hover:bg-amber-950/25 disabled:opacity-50'
                    : 'border-green-500 text-green-300 hover:bg-green-950/30 disabled:opacity-50'
                  : procurement
                    ? 'border-slate-600 text-slate-500'
                    : 'border-gray-500 text-gray-500'
              }`}
            >
              <Printer size={14} />
              Print
            </button>
          </div>
        </div>

        {mainDocument ? (
          <div className="col-span-12">
            <DocumentImageReaderSection
              mainDocument={mainDocument}
              logs={logs}
              isGenerating={isGenerating}
              workflow={workflow}
            />
          </div>
        ) : null}
      </div>

      {isSupportModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setIsSupportModalOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-gray-900 border dark:border-gray-700 shadow-xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Support Document</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{supportModalDescription}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportModalOpen(false)}
                className="rounded-lg px-2 py-1 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                ✕
              </button>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                Upload Support Document (Optional)
              </label>
              <input
                type="file"
                accept=".pdf,.docx,.txt,.csv,.md,.png,.jpg,.jpeg,.webp,.tif,.tiff"
                onChange={(e) => setSupportDocument(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-700 dark:text-gray-300 file:mr-4 file:rounded-md file:border-0 file:bg-gray-600 file:px-3 file:py-2 file:text-white hover:file:bg-gray-700"
              />
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {supportDocument ? `Selected: ${supportDocument.name}` : 'No file selected'}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setSupportDocument(null);
                  setIsSupportModalOpen(false);
                }}
                className="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={() => setIsSupportModalOpen(false)}
                className={
                  procurement
                    ? 'rounded-lg bg-teal-600 px-4 py-2 font-medium text-white hover:bg-teal-700'
                    : 'rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700'
                }
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {isReportModalOpen && report ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
          <button
            type="button"
            aria-label="Close report modal"
            onClick={() => setIsReportModalOpen(false)}
            className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#c4d2f0] bg-white shadow-2xl dark:border-[#2a3460] dark:bg-[#0d1431]"
          >
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[#d5e0f5] px-4 py-3 dark:border-[#2a3460]">
              <div className="min-w-0">
                <h2 id="report-modal-title" className="truncate text-base font-semibold text-[#153063] dark:text-[#edf1ff]">
                  Report
                </h2>
                <p className="truncate text-xs text-[#627ab1] dark:text-[#93a2d2]">
                  Report ID {report.id} · Press Esc to close
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsReportModalOpen(false)}
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#c3d1ee] p-2 text-[#35508a] hover:bg-[#f0f4ff] dark:border-[#3d4d86] dark:text-[#d4ddff] dark:hover:bg-[#182553]"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8fbff] p-4 sm:p-6 dark:bg-[#080d22]">
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#c4d2f0] bg-white p-4 dark:border-[#202a57] dark:bg-[#0d1431]">
                  <h3 className="mb-3 text-sm font-semibold text-[#1b3368] dark:text-[#e7ecff]">Document Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-[#627ab1] dark:text-[#93a2d2]">File Name</span>
                      <span className="truncate text-[#1f3a73] dark:text-[#e6ebff]">{mainDocument?.name || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#627ab1] dark:text-[#93a2d2]">Document Type</span>
                      <span className="text-[#1f3a73] dark:text-[#e6ebff]">{resolvedDocumentType || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#627ab1] dark:text-[#93a2d2]">File Size</span>
                      <span className="text-[#1f3a73] dark:text-[#e6ebff]">
                        {mainDocument ? `${(mainDocument.size / (1024 * 1024)).toFixed(2)} MB` : 'N/A'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#627ab1] dark:text-[#93a2d2]">Upload Time</span>
                      <span className="text-[#1f3a73] dark:text-[#e6ebff]">{new Date().toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between gap-3">
                      <span className="text-[#627ab1] dark:text-[#93a2d2]">Number of Pages</span>
                      <span className="text-[#1f3a73] dark:text-[#e6ebff]">
                        {isPageCountLoading
                          ? 'Detecting...'
                          : mainDocument
                            ? (mainDocumentPageCount ?? 'N/A')
                            : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#c4d2f0] bg-white p-4 dark:border-[#202a57] dark:bg-[#0d1431]">
                  <div className="min-w-0">
                    <h3 className="text-lg font-semibold text-[#153063] dark:text-[#edf1ff]">Report</h3>
                    <p className="mt-0.5 truncate text-xs text-[#627ab1] dark:text-[#93a2d2]">
                      Report ID {report.id} · Markdown below
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        reportMarkdownAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
                    >
                      <FileText size={16} />
                      Open report
                    </button>
                    <button
                      type="button"
                      onClick={handlePreviewRefresh}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#a9bee9] px-3 py-2 text-xs font-medium text-[#2d4f8f] hover:bg-[#e8f0ff] dark:border-[#3d4d86] dark:text-[#d4ddff] dark:hover:bg-[#182553]"
                    >
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={handlePrintReport}
                      disabled={!report?.id}
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-xs font-medium ${
                        report?.id
                          ? 'border-blue-500 text-blue-700 hover:bg-blue-50 dark:text-blue-200 dark:hover:bg-blue-950/30 disabled:opacity-50'
                          : 'border-[#3a4a83] text-[#7f8dbd]'
                      }`}
                    >
                      <Printer size={14} />
                      Print PDF
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#a9bee9] px-3 py-2 text-xs font-medium text-[#2d4f8f] hover:bg-[#e8f0ff] dark:border-[#3d4d86] dark:text-[#d4ddff] dark:hover:bg-[#182553]"
                    >
                      <Share2 size={14} />
                      Share
                    </button>
                  </div>
                </div>

                <div
                  ref={reportMarkdownAnchorRef}
                  className="scroll-mt-4 rounded-xl border border-[#e2e9fb] bg-white p-4 shadow-sm dark:border-[#212e5c] dark:bg-[#0a1028]"
                >
                  <ReportMarkdownView markdown={report.report_markdown} variant="document" />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
