import { useEffect, useMemo, useRef, useState } from 'react';
import {
  fetchProcessReport,
  generateProcessReportStream,
  getProcessReportDownloadUrl,
} from '../../services/processReportService';
import ReportMarkdownView from '../../components/Common/ReportMarkdownView';

const ENGINEERING_DOCUMENT_TYPES = [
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

const INITIAL_LOGS = [
  'Petrolenz Engine v4.2 — Ready',
  'Awaiting project document upload.',
];

export default function Process() {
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
  const docTypeDropdownRef = useRef(null);
  const consoleBodyRef = useRef(null);

  const canGenerate = Boolean(documentType && mainDocument && !isGenerating);
  const downloadUrl = useMemo(
    () => (report?.id ? getProcessReportDownloadUrl(report.id) : ''),
    [report],
  );

  const pushLog = (line) => {
    setLogs((prev) => [...prev, line]);
  };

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

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-blue-800 dark:text-blue-400">Process Document QA/QC</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          Upload your engineering document and generate a structured QA/QC report with instant preview and download.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-700 shadow-sm p-4 space-y-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Input</h2>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Engineering Document Type
            </label>
            <div ref={docTypeDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setIsDocTypeOpen((prev) => !prev)}
                className="w-full rounded-lg border dark:border-gray-600 px-3 py-2 bg-white dark:bg-gray-800 text-left text-gray-900 dark:text-gray-100"
              >
                {documentType || 'Select document type'}
              </button>
              {isDocTypeOpen ? (
                <div className="absolute z-20 mt-1 w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 shadow-lg max-h-60 overflow-y-auto">
                  {ENGINEERING_DOCUMENT_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setDocumentType(type);
                        setIsDocTypeOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-blue-50 dark:hover:bg-gray-700 ${
                        documentType === type ? 'bg-blue-100 dark:bg-blue-900/40' : ''
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Upload Project Document
            </label>
            <input
              type="file"
              accept=".pdf,.docx,.txt,.csv,.md"
              onChange={(e) => handleProjectDocumentChange(e.target.files?.[0] || null)}
              className="block w-full text-sm text-gray-700 dark:text-gray-300 file:mr-4 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:text-white hover:file:bg-blue-700"
            />
          </div>

          {mainDocument ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border dark:border-gray-700 bg-gray-50 dark:bg-gray-950/40 px-3 py-2">
              <div className="min-w-0">
                <div className="text-sm font-medium text-gray-800 dark:text-gray-200">Support Document</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {supportDocument ? supportDocument.name : 'Not attached'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSupportModalOpen(true)}
                className="shrink-0 rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                {supportDocument ? 'Change' : 'Add'}
              </button>
            </div>
          ) : null}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="rounded-lg bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isGenerating ? 'Generating QA/QC Report...' : 'Generate QA/QC Report'}
            </button>
          </div>

          {error ? (
            <div className="rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 p-3 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          ) : null}
          <div className="bg-black rounded-xl border border-gray-800 shadow-sm p-4">
            <h2 className="text-green-300 font-semibold mb-2">Processing Console</h2>
            <div
              ref={consoleBodyRef}
              className="h-[300px] overflow-auto font-mono text-xs leading-6 text-green-200"
            >
              <pre className="whitespace-pre-wrap break-words">
                {typedTerminalOutput}
                <span className="inline-block w-2 h-4 align-middle ml-0.5 bg-green-300 animate-pulse" />
              </pre>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={handlePreviewRefresh}
                disabled={!report?.id || isGenerating}
                className="rounded-lg border border-gray-500 px-4 py-2 font-medium text-gray-200 hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Open Report
              </button>
              <a
                href={downloadUrl || '#'}
                className={`rounded-lg border px-4 py-2 font-medium ${
                  downloadUrl
                    ? 'border-green-500 text-green-300 hover:bg-green-950/30'
                    : 'border-gray-500 text-gray-500 pointer-events-none'
                }`}
              >
                Download
              </a>
            </div>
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
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Add Support Document</h3>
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
        <div className="bg-white dark:bg-gray-900 rounded-xl border dark:border-gray-700 shadow-sm p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Report Preview</h2>
            <span className="text-xs rounded bg-gray-100 dark:bg-gray-800 px-2 py-1 text-gray-600 dark:text-gray-300">
              Report ID: {report.id}
            </span>
            <span className="text-xs rounded bg-gray-100 dark:bg-gray-800 px-2 py-1 text-gray-600 dark:text-gray-300">
              Stored in DB
            </span>
          </div>
          <div className="bg-gray-50 dark:bg-gray-950 border dark:border-gray-700 rounded-lg p-4 max-h-[500px] overflow-auto">
            <ReportMarkdownView markdown={report.report_markdown} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
