import { useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchProcessReport,
  generateProcessReportStream,
  printProcessReportPdf,
} from '../../services/processReportService';
import ReportMarkdownView from '../../components/Common/ReportMarkdownView';
import { getChecklistItemsForDepartment } from './departmentChecklistData';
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
} from 'lucide-react';

const ENGINEERING_DOCUMENT_TYPES = getChecklistItemsForDepartment('civil-structural')
  .map((item) => item.title)
  // Strip trailing "— ... CHECKLIST" suffix so the dropdown stays readable.
  .map((t) => String(t).replace(/\s*[—-]\s*[^—-]*CHECKLIST\s*$/i, '').trim());

const INITIAL_LOGS = ['Petrolenz Engine v4.2 — Ready', 'Awaiting project document upload.'];

async function getPdfPageCount(file) {
  if (!file || !file.name?.toLowerCase().endsWith('.pdf')) return null;
  try {
    const pdfjsLib = await import('pdfjs-dist');
    if (pdfjsLib?.GlobalWorkerOptions) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${
        pdfjsLib.version || '4.4.168'
      }/build/pdf.worker.min.mjs`;
    }
    const data = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    return pdf.numPages || null;
  } catch {
    return null;
  }
}

export default function CivilStructural() {
  const [documentType, setDocumentType] = useState('');
  const [isDocTypeOpen, setIsDocTypeOpen] = useState(false);
  const [mainDocument, setMainDocument] = useState(null);
  const [supportDocument, setSupportDocument] = useState(null);
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [supportModalSeenForMain, setSupportModalSeenForMain] = useState('');
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [typedLogLength, setTypedLogLength] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [mainDocumentPageCount, setMainDocumentPageCount] = useState(null);
  const [isPageCountLoading, setIsPageCountLoading] = useState(false);
  const docTypeDropdownRef = useRef(null);
  const consoleBodyRef = useRef(null);

  const canGenerate = Boolean(documentType && mainDocument && !isGenerating);
  const activeStep = report ? 4 : isGenerating ? 3 : mainDocument ? 2 : 1;
  const pushLog = (line) => setLogs((prev) => [...prev, line]);

  const terminalOutput = useMemo(() => logs.join('\n'), [logs]);
  const typedTerminalOutput = useMemo(
    () => terminalOutput.slice(0, typedLogLength),
    [terminalOutput, typedLogLength],
  );

  const handleProjectDocumentChange = (file) => {
    setMainDocument(file || null);
    setSupportDocument(null);
    setError('');

    const key = file?.name || '';
    if (key && key !== supportModalSeenForMain) {
      setSupportModalSeenForMain(key);
      setIsSupportModalOpen(true);
    }
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;

    setIsGenerating(true);
    setError('');
    setReport(null);
    setLogs(INITIAL_LOGS);

    try {
      let receivedReport = null;
      await generateProcessReportStream(
        {
          documentType,
          mainDocument,
          supportDocument,
          // Force correct report heading/category regardless of documentType text.
          reportCategory: 'civil-structural',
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
      const details =
        err?.response?.data?.details ||
        err?.response?.data?.error ||
        err?.message;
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
      const details =
        err?.response?.data?.details || err?.response?.data?.error || err?.message;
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
      const details =
        err?.response?.data?.details ||
        err?.response?.data?.error ||
        err?.message;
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
    setTypedLogLength((prev) => (terminalOutput.length < prev ? 0 : prev));
  }, [terminalOutput]);

  useEffect(() => {
    if (typedLogLength >= terminalOutput.length) return undefined;

    const timer = window.setTimeout(() => {
      setTypedLogLength((prev) => Math.min(prev + 2, terminalOutput.length));
    }, 16);

    return () => window.clearTimeout(timer);
  }, [typedLogLength, terminalOutput.length]);

  useEffect(() => {
    if (!consoleBodyRef.current) return;
    consoleBodyRef.current.scrollTop = consoleBodyRef.current.scrollHeight;
  }, [typedTerminalOutput]);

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

  return (
    <div className="space-y-6 p-4 text-gray-800 dark:text-[#d6dcff] md:p-6">
      <div className="rounded-2xl border border-[#c4d2f0] bg-white shadow-lg shadow-blue-100/50 dark:border-[#202a57] dark:bg-[#0d1431] dark:shadow-[#040816]/40">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#cfd9ee] px-5 py-4 dark:border-[#1d2750]">
          <div>
            <h1 className="text-xl font-semibold text-[#0f1d44] dark:text-[#e9edff] md:text-2xl">
              Civil &amp; Structural Document QA/QC
            </h1>
            <p className="mt-1 text-sm text-[#5d6f9d] dark:text-[#9aa8d6]">
              Upload your engineering document and generate a structured QA/QC report.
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
                      ? 'border-blue-400/60 bg-blue-500/15'
                      : 'border-[#c3d1ee] bg-[#f7faff] dark:border-[#2a3460] dark:bg-[#10193b]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        done || active
                          ? 'bg-blue-500 text-white'
                          : 'bg-[#e5ecff] text-[#5570aa] dark:bg-[#1c2548] dark:text-[#9aa8d6]'
                      }`}
                    >
                      {step.id}
                    </span>
                    <Icon size={14} className={done || active ? 'text-blue-300' : 'text-[#6480bc] dark:text-[#7f8dbb]'} />
                    <span className="text-xs font-medium text-[#415e99] dark:text-[#d2d9f8]">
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
        <div className="col-span-12 space-y-5 rounded-2xl border border-[#c4d2f0] bg-white p-5 dark:border-[#202a57] dark:bg-[#0d1431] lg:col-span-7">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#3c5a95] dark:text-[#c9d3f8]">
              Engineering Document Type
            </label>
            <div ref={docTypeDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setIsDocTypeOpen((prev) => !prev)}
                className="flex w-full items-center justify-between rounded-lg border border-[#bdcceb] bg-[#f8fbff] px-3 py-2 text-left text-sm text-[#1f3569] dark:border-[#2b3766] dark:bg-[#111a3d] dark:text-[#e5eaff]"
              >
                <span>{documentType || 'Select document type'}</span>
                <ChevronDown size={16} className="text-[#6f88be] dark:text-[#8ea0d3]" />
              </button>
              {isDocTypeOpen ? (
                <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-[#bdcceb] bg-white shadow-lg dark:border-[#2b3766] dark:bg-[#111a3d]">
                  {ENGINEERING_DOCUMENT_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setDocumentType(type);
                        setIsDocTypeOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-[#e8f0ff] dark:hover:bg-[#182553] ${
                        documentType === type
                          ? 'bg-[#1a2d68] text-white'
                          : 'text-[#29457b] dark:text-[#d7dfff]'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-[#b9cbed] bg-[#f6f9ff] p-6 text-center dark:border-[#314073] dark:bg-[#10193b]">
            <UploadCloud className="mx-auto mb-3 text-[#6783bf] dark:text-[#7f95d8]" size={34} />
            <p className="mb-3 text-sm text-[#385793] dark:text-[#d6defe]">
              Drag and drop your file here
            </p>
            <input
              type="file"
              accept=".pdf,.docx,.txt,.csv,.md"
              onChange={(e) => handleProjectDocumentChange(e.target.files?.[0] || null)}
              className="mx-auto block w-full max-w-xs text-xs text-[#5c77af] dark:text-[#99a9da] file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-white hover:file:bg-blue-700"
            />
            {mainDocument ? (
              <p className="mt-3 truncate text-xs text-emerald-600 dark:text-emerald-300">
                {mainDocument.name}
              </p>
            ) : null}
          </div>

          {mainDocument ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#c3d1ee] bg-[#f7faff] px-3 py-2 dark:border-[#2b3766] dark:bg-[#10193b]">
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#1a3062] dark:text-[#e2e8ff]">
                  Support Document
                </div>
                <div className="truncate text-xs text-[#647eb4] dark:text-[#92a1cf]">
                  {supportDocument ? supportDocument.name : 'Not attached'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportModalOpen(true)}
                className="shrink-0 rounded-lg border border-[#9bb3e4] px-3 py-2 text-sm font-medium text-[#2e4f8f] hover:bg-[#e8f0ff] dark:border-[#3a497f] dark:text-[#d6defd] dark:hover:bg-[#192551]"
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
              className="rounded-lg bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? 'Generating QA/QC Report...' : 'Start QA/QC Analysis'}
            </button>
          </div>
        </div>

        <div className="col-span-12 rounded-2xl border border-[#c4d2f0] bg-[#0b1220] p-4 dark:border-[#202a57] dark:bg-black lg:col-span-5">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-green-300 font-semibold">Processing Console</h2>
            <span className="text-[11px] text-green-200/80">{isGenerating ? 'Running' : 'Idle'}</span>
          </div>
          <div
            ref={consoleBodyRef}
            className="h-[320px] overflow-auto rounded-lg border border-[#1e2c47] bg-black/60 p-3 font-mono text-xs leading-6 text-green-200"
          >
            <pre className="whitespace-pre-wrap break-words">
              {typedTerminalOutput}
              <span className="inline-block w-2 h-4 align-middle ml-0.5 bg-green-300 animate-pulse" />
            </pre>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handlePreviewRefresh}
              disabled={!report?.id || isGenerating}
              className="rounded-lg border border-gray-500 px-3 py-2 text-sm font-medium text-gray-200 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Open Report
            </button>
            <button
              type="button"
              onClick={handlePrintReport}
              disabled={!report?.id || isGenerating}
              className={`rounded-lg border px-3 py-2 text-sm font-medium text-center inline-flex items-center justify-center gap-1 ${
                report?.id
                  ? 'border-green-500 text-green-300 hover:bg-green-950/30 disabled:opacity-50'
                  : 'border-gray-500 text-gray-500'
              }`}
            >
              <Printer size={14} />
              Print
            </button>
          </div>
        </div>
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
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Add Support Document
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Optional references to improve report quality.
                </p>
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
                accept=".pdf,.docx,.txt,.csv,.md"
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
                className="rounded-lg bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {report ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#c4d2f0] bg-white p-4 lg:col-span-2 dark:border-[#202a57] dark:bg-[#0d1431]">
              <h3 className="mb-3 text-sm font-semibold text-[#1b3368] dark:text-[#e7ecff]">
                Document Information
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-[#627ab1] dark:text-[#93a2d2]">File Name</span>
                  <span className="truncate text-[#1f3a73] dark:text-[#e6ebff]">
                    {mainDocument?.name || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#627ab1] dark:text-[#93a2d2]">Document Type</span>
                  <span className="text-[#1f3a73] dark:text-[#e6ebff]">
                    {documentType || 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#627ab1] dark:text-[#93a2d2]">File Size</span>
                  <span className="text-[#1f3a73] dark:text-[#e6ebff]">
                    {mainDocument
                      ? `${(mainDocument.size / (1024 * 1024)).toFixed(2)} MB`
                      : 'N/A'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#627ab1] dark:text-[#93a2d2]">Upload Time</span>
                  <span className="text-[#1f3a73] dark:text-[#e6ebff]">
                    {new Date().toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-[#627ab1] dark:text-[#93a2d2]">Number of Pages</span>
                  <span className="text-[#1f3a73] dark:text-[#e6ebff]">
                    {isPageCountLoading
                      ? 'Detecting...'
                      : mainDocument
                        ? mainDocumentPageCount ?? 'N/A'
                        : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-[#c4d2f0] bg-white p-4 dark:border-[#202a57] dark:bg-[#0d1431]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-semibold text-[#153063] dark:text-[#edf1ff]">
                  Report Preview
                </h2>
                <span className="rounded bg-[#ecf2ff] px-2 py-1 text-xs text-[#5f79b0] dark:bg-[#121d45] dark:text-[#9fb0e3]">
                  Report ID: {report.id}
                </span>
                <span className="rounded bg-[#ecf2ff] px-2 py-1 text-xs text-[#5f79b0] dark:bg-[#121d45] dark:text-[#9fb0e3]">
                  Stored in DB
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePreviewRefresh}
                  className="inline-flex items-center gap-1 rounded-md border border-[#a9bee9] px-3 py-1.5 text-xs text-[#2d4f8f] hover:bg-[#e8f0ff] dark:border-[#3d4d86] dark:text-[#d4ddff] dark:hover:bg-[#182553]"
                >
                  <FileText size={13} />
                  Open Full Report
                </button>
                <button
                  type="button"
                  onClick={handlePrintReport}
                  disabled={!report?.id}
                  className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs ${
                    report?.id
                      ? 'border-blue-500 text-blue-300 hover:bg-blue-950/20 disabled:opacity-50'
                      : 'border-[#3a4a83] text-[#7f8dbd]'
                  }`}
                >
                  <Printer size={13} />
                  Print PDF
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 rounded-md border border-[#a9bee9] px-3 py-1.5 text-xs text-[#2d4f8f] hover:bg-[#e8f0ff] dark:border-[#3d4d86] dark:text-[#d4ddff] dark:hover:bg-[#182553]"
                >
                  <Share2 size={13} />
                  Share Report
                </button>
              </div>
            </div>

            <div className="max-h-[500px] overflow-auto rounded-lg border border-[#c4d2f0] bg-[#f8fbff] p-4 dark:border-[#212e5c] dark:bg-[#0a1028]">
              <ReportMarkdownView markdown={report.report_markdown} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
