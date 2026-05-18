import { FileText, X } from 'lucide-react';
import { groupFilesByRequiredDocument } from '@/utils/tbePackageFileGrouping';
import { TBE_REQUIRED_DOCUMENTS } from '@/config/tbeRequiredDocuments';

function displayFileName(file) {
  return file.webkitRelativePath || file.name;
}

function fileExtensionLabel(file) {
  const name = (file.name || '').trim();
  const dot = name.lastIndexOf('.');
  if (dot <= 0 || dot === name.length - 1) return '';
  return name.slice(dot).toLowerCase();
}

function primaryFileKey(file) {
  const rel = file.webkitRelativePath || file.name;
  return `${rel}:${file.size}:${file.lastModified}`;
}

/**
 * Right column: uploaded files grouped under required document section titles.
 */
export default function TbeUploadedDocumentsPanel({
  files = [],
  requiredDocuments = TBE_REQUIRED_DOCUMENTS,
  onRemoveAt,
  onClearAll,
  primaryTotalBytes = 0,
  isPageCountLoading = false,
  mainDocumentPageCount = null,
  pdfFileCount = 0,
}) {
  const sections = groupFilesByRequiredDocument(files, requiredDocuments);

  return (
    <div className="col-span-12 lg:col-span-6">
      <div className="flex h-full min-h-[18rem] flex-col rounded-2xl border border-stone-200 bg-white dark:border-zinc-600 dark:bg-zinc-900/80 sm:min-h-[22rem] lg:min-h-[min(28rem,55vh)]">
        <div className="border-b border-stone-200 px-4 py-3 dark:border-zinc-700">
          <p className="text-sm font-semibold text-stone-800 dark:text-stone-200">Required documents</p>
          <p className="mt-0.5 text-xs text-stone-500 dark:text-zinc-500">
            Files are grouped automatically after upload
          </p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:max-h-[min(28rem,55vh)]">
          {files.length === 0 ? (
            <p className="px-1 py-6 text-center text-sm text-stone-500 dark:text-zinc-500">
              Upload a folder or files to see them sorted here.
            </p>
          ) : (
            <div className="space-y-4">
              {sections.map((section) => (
                <section key={section.title}>
                  <h4 className="text-xs font-bold text-stone-800 dark:text-stone-100">
                    <span className="text-amber-800 dark:text-amber-300/90">{section.index + 1}.</span>{' '}
                    {section.title}
                    <span className="ml-1.5 font-normal text-stone-500 dark:text-zinc-500">
                      ({section.files.length})
                    </span>
                  </h4>
                  {section.files.length === 0 ? (
                    <p className="mt-1 px-1 text-[11px] italic text-stone-400 dark:text-zinc-500">No files</p>
                  ) : (
                    <ul className="mt-1 space-y-0">
                      {section.files.map(({ file: f, docIndex }) => {
                        const ext = fileExtensionLabel(f);
                        return (
                          <li
                            key={primaryFileKey(f)}
                            className="flex items-center gap-2 border-b border-stone-200/90 px-1 py-2 last:border-b-0 dark:border-zinc-700/80"
                          >
                            <FileText className="h-4 w-4 shrink-0 text-stone-500 dark:text-zinc-400" aria-hidden />
                            <span
                              className="min-w-0 flex-1 truncate text-sm font-medium text-stone-800 dark:text-stone-100"
                              title={displayFileName(f)}
                            >
                              {displayFileName(f)}
                            </span>
                            {ext ? (
                              <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-zinc-400">
                                {ext}
                              </span>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => onRemoveAt?.(docIndex)}
                              className="inline-flex shrink-0 items-center justify-center rounded-md p-1 text-stone-500 transition hover:bg-stone-100 hover:text-stone-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-stone-100"
                              aria-label={`Remove ${f.name || 'file'}`}
                            >
                              <X className="h-4 w-4" aria-hidden />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
        {files.length > 0 ? (
          <div className="border-t border-stone-200 px-4 py-2.5 dark:border-zinc-700">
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
              onClick={onClearAll}
              className="mt-1 text-[11px] font-semibold text-amber-800 underline-offset-2 hover:underline dark:text-amber-300/90"
            >
              Clear all files
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
