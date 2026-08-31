import { useEffect } from 'react';
import { Calendar, FileText, Printer, User, X } from 'lucide-react';
import ReportMarkdownView from '@/components/Common/ReportMarkdownView';
import {
  extractQaQcReportBody,
  formatDocumentList,
  formatReportDateTime,
  getQaQcReportTitle,
} from '@/utils/qaQcReportPreview';

function MetaRow({ label, children }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[9rem_1fr] sm:items-start sm:gap-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-[#627ab1] dark:text-[#93a2d2]">
        {label}
      </dt>
      <dd className="min-w-0 text-sm text-[#1f3a73] dark:text-[#e6ebff]">{children}</dd>
    </div>
  );
}

function DocumentList({ items }) {
  if (!items.length) {
    return <span className="text-[#8a9bc4] dark:text-[#7f91c4]">Not provided</span>;
  }
  return (
    <ol className="m-0 list-decimal space-y-1.5 pl-5">
      {items.map((name, index) => (
        <li key={`${name}-${index}`} className="break-words leading-snug">
          {name}
        </li>
      ))}
    </ol>
  );
}

export default function QaQcReportViewModal({
  open = false,
  report,
  loading = false,
  checkedBy,
  onClose,
  onPrint,
}) {
  const isOpen = open || Boolean(report) || loading;

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const title = report ? getQaQcReportTitle(report) : 'QA/QC Report';
  const mainDocuments = formatDocumentList(report?.main_document_name);
  const supportDocuments = formatDocumentList(report?.support_document_name);
  const bodyMarkdown = report ? extractQaQcReportBody(report.report_markdown) : '';

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        aria-label="Close report preview"
        onClick={onClose}
        className="absolute inset-0 bg-black/55 backdrop-blur-[1px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qaqc-report-modal-title"
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#c4d2f0] bg-white shadow-2xl dark:border-[#2a3460] dark:bg-[#0d1431]"
      >
        <div className="flex shrink-0 flex-wrap items-start justify-between gap-3 border-b border-[#d5e0f5] px-4 py-4 dark:border-[#2a3460] sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-700 dark:text-blue-300">
              QA / QC Report
            </p>
            <h2
              id="qaqc-report-modal-title"
              className="mt-1 truncate text-lg font-semibold text-[#153063] dark:text-[#edf1ff] sm:text-xl"
            >
              {title}
            </h2>
            {report?.id ? (
              <p className="mt-1 text-xs text-[#627ab1] dark:text-[#93a2d2]">
                Report ID {report.id}
                {report.created_at ? ` · ${formatReportDateTime(report.created_at)}` : ''}
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            {report?.id && onPrint ? (
              <button
                type="button"
                onClick={() => onPrint(report.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#a9bee9] px-3 py-2 text-xs font-medium text-[#2d4f8f] hover:bg-[#e8f0ff] dark:border-[#3d4d86] dark:text-[#d4ddff] dark:hover:bg-[#182553]"
              >
                <Printer size={14} />
                Print PDF
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-lg border border-[#c3d1ee] p-2 text-[#35508a] hover:bg-[#f0f4ff] dark:border-[#3d4d86] dark:text-[#d4ddff] dark:hover:bg-[#182553]"
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#f8fbff] p-4 sm:p-6 dark:bg-[#080d22]">
          {loading ? (
            <div className="rounded-2xl border border-[#c4d2f0] bg-white p-8 text-center text-sm text-[#627ab1] dark:border-[#202a57] dark:bg-[#0d1431] dark:text-[#93a2d2]">
              Loading report preview…
            </div>
          ) : report ? (
            <div className="space-y-4">
              <section className="rounded-2xl border border-[#c4d2f0] bg-white p-4 shadow-sm dark:border-[#202a57] dark:bg-[#0d1431] sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold text-[#1b3368] dark:text-[#e7ecff]">Document Information</h3>
                  {report.document_type ? (
                    <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                      {report.document_type}
                    </span>
                  ) : null}
                </div>
                <dl className="space-y-4">
                  <MetaRow label="Main document(s)">
                    <DocumentList items={mainDocuments} />
                  </MetaRow>
                  <MetaRow label="Support document(s)">
                    <DocumentList items={supportDocuments} />
                  </MetaRow>
                  <MetaRow label="Checked by">
                    <span className="inline-flex items-center gap-1.5">
                      <User size={14} className="shrink-0 text-[#7f95c8]" />
                      {checkedBy || report.checked_by || '—'}
                    </span>
                  </MetaRow>
                  <MetaRow label="Generated at">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} className="shrink-0 text-[#7f95c8]" />
                      {formatReportDateTime(report.created_at)}
                    </span>
                  </MetaRow>
                </dl>
              </section>

              <section className="rounded-2xl border border-[#c4d2f0] bg-white shadow-sm dark:border-[#202a57] dark:bg-[#0d1431]">
                <div className="flex items-center gap-2 border-b border-[#e2e9fb] px-4 py-3 dark:border-[#212e5c] sm:px-5">
                  <FileText size={16} className="text-[#4f6fb8] dark:text-[#8ea4e8]" />
                  <h3 className="text-sm font-semibold text-[#1b3368] dark:text-[#e7ecff]">Report Content</h3>
                </div>
                <div className="p-4 sm:p-5">
                  {bodyMarkdown ? (
                    <ReportMarkdownView markdown={bodyMarkdown} variant="document" />
                  ) : (
                    <p className="text-sm text-[#627ab1] dark:text-[#93a2d2]">No report content available.</p>
                  )}
                </div>
              </section>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#c4d2f0] bg-white p-8 text-center text-sm text-[#627ab1] dark:border-[#202a57] dark:bg-[#0d1431] dark:text-[#93a2d2]">
              Preview unavailable.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
