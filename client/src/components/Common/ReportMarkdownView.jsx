import React, { useMemo } from 'react';
import { stripStructuredDataFromMarkdown, normalizeDocumentListsInMarkdown } from '@/utils/tbeReportStructured';

const MARKDOWN_TABLE_LINE = /^\s*\|.*\|\s*$/;
const MARKDOWN_TABLE_DIVIDER = /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*$/;
const BOLD_KEY_VALUE_LINE = /^\s*\*\*([^*]+):\*\*\s*(.*)\s*$/;
const SPACED_KEY_VALUE_LINE = /^([^:][^]*?)\s{2,}(.+)$/;
const PLAIN_KEY_VALUE_LINE = /^\s*([A-Za-z][A-Za-z0-9\s/&.'-]{2,80}):\s+(.+)\s*$/;

const NUMBERED_ITEM_LINE = /^\s*\d+\.\s+(.+)\s*$/;
const DOC_LIST_LABEL_RE = /^(main|support)\s+document/i;

const parseInlineMarkdown = (text) => {
  const content = String(text || '');
  const parts = content.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);

  return parts.map((part, index) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return (
        <strong key={`${part}-${index}`} className="font-semibold text-gray-900 dark:text-gray-100">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (/^`[^`]+`$/.test(part)) {
      return (
        <code
          key={`${part}-${index}`}
          className="px-1 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 text-[0.9em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${part}-${index}`}>{part}</span>;
  });
};

function renderKeyValueCell(label, value) {
  if (DOC_LIST_LABEL_RE.test(String(label || ''))) {
    const items = String(value || '')
      .split(/\n+/)
      .map((line) => String(line || '').trim().replace(/^\d+\.\s+/, '').trim())
      .filter(Boolean)
      .filter((item) => !/^not provided$/i.test(item));
    if (!items.length) {
      return parseInlineMarkdown(value || 'Not provided');
    }
    return (
      <ol className="m-0 list-decimal space-y-1.5 pl-5">
        {items.map((item, itemIndex) => (
          <li key={`doc-${itemIndex}`} className="break-words leading-snug">
            {parseInlineMarkdown(item)}
          </li>
        ))}
      </ol>
    );
  }

  if (String(value || '').includes('\n')) {
    return (
      <div className="space-y-1 whitespace-pre-wrap break-words">
        {String(value)
          .split('\n')
          .map((line, lineIndex) => (
            <div key={`kv-line-${lineIndex}`}>{parseInlineMarkdown(line)}</div>
          ))}
      </div>
    );
  }

  return parseInlineMarkdown(value || '');
}

const splitTableCells = (line) =>
  String(line || '')
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

export default function ReportMarkdownView({ markdown, variant = 'default' }) {
  const isDocument = variant === 'document';
  const displayMarkdown = useMemo(
    () => normalizeDocumentListsInMarkdown(stripStructuredDataFromMarkdown(markdown)),
    [markdown],
  );
  const lines = String(displayMarkdown || '').split('\n');
  const blocks = [];

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i] || '';
    const line = rawLine.trim();

    if (!line) {
      continue;
    }

    if (MARKDOWN_TABLE_LINE.test(line)) {
      const tableLines = [line];
      while (i + 1 < lines.length && MARKDOWN_TABLE_LINE.test((lines[i + 1] || '').trim())) {
        tableLines.push(lines[i + 1].trim());
        i += 1;
      }
      blocks.push({ type: 'table', lines: tableLines });
      continue;
    }

    if (line === '---') {
      blocks.push({ type: 'divider' });
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
      });
      continue;
    }

    const keyValueMatch = line.match(BOLD_KEY_VALUE_LINE);
    if (keyValueMatch) {
      const label = keyValueMatch[1].trim();
      let value = keyValueMatch[2].trim();
      // Attach following "1. file.pdf" lines under Main/Support document rows.
      if (DOC_LIST_LABEL_RE.test(label)) {
        const numbered = [];
        while (i + 1 < lines.length) {
          const next = (lines[i + 1] || '').trim();
          const numberedMatch = next.match(NUMBERED_ITEM_LINE);
          if (!numberedMatch) break;
          numbered.push(numberedMatch[1].trim());
          i += 1;
        }
        if (numbered.length) {
          value = numbered.map((name, idx) => `${idx + 1}. ${name}`).join('\n');
        }
      }
      blocks.push({
        type: 'keyValue',
        label,
        value,
      });
      continue;
    }

    const spacedKeyValueMatch = line.match(SPACED_KEY_VALUE_LINE);
    if (spacedKeyValueMatch) {
      blocks.push({
        type: 'keyValue',
        label: spacedKeyValueMatch[1].trim(),
        value: spacedKeyValueMatch[2].trim(),
      });
      continue;
    }

    const plainKeyValueMatch = line.match(PLAIN_KEY_VALUE_LINE);
    if (plainKeyValueMatch) {
      blocks.push({
        type: 'keyValue',
        label: plainKeyValueMatch[1].trim(),
        value: plainKeyValueMatch[2].trim(),
      });
      continue;
    }

    if (line.startsWith('- ')) {
      const items = [line.replace(/^- /, '').trim()];
      while (i + 1 < lines.length && (lines[i + 1] || '').trim().startsWith('- ')) {
        items.push((lines[i + 1] || '').trim().replace(/^- /, '').trim());
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    blocks.push({ type: 'paragraph', text: line });
  }

  return (
    <div
      className={
        isDocument
          ? 'space-y-5 text-sm leading-relaxed text-[#1f3569] dark:text-[#d6defe]'
          : 'space-y-4 text-sm text-gray-800 dark:text-gray-200'
      }
    >
      {blocks.map((block, index) => {
        if (block.type === 'divider') {
          return <hr key={`divider-${index}`} className="border-gray-200 dark:border-gray-700" />;
        }

        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <h3
                key={`h1-${index}`}
                className={
                  isDocument
                    ? 'border-b border-[#d5e0f5] pb-2 text-xl font-semibold tracking-tight text-[#153063] dark:border-[#2a3460] dark:text-[#edf1ff]'
                    : 'text-2xl font-semibold tracking-tight text-gray-900 dark:text-white'
                }
              >
                {block.text}
              </h3>
            );
          }
          if (block.level === 2) {
            return (
              <h4
                key={`h2-${index}`}
                className={
                  isDocument
                    ? 'pt-1 text-lg font-semibold text-[#1b3368] dark:text-[#e7ecff]'
                    : 'border-t border-black/70 pt-3 text-2xl font-bold uppercase tracking-tight text-gray-900 dark:border-white/70 dark:text-white'
                }
              >
                {block.text}
              </h4>
            );
          }
          return (
            <h5
              key={`h3-${index}`}
              className={
                isDocument
                  ? 'text-base font-semibold text-[#29457b] dark:text-[#d6defd]'
                  : 'text-lg font-semibold text-gray-900 dark:text-white'
              }
            >
              {block.text}
            </h5>
          );
        }

        if (block.type === 'keyValue') {
          const previousType = blocks[index - 1]?.type;
          if (previousType === 'keyValue') {
            return null;
          }

          const keyValueGroup = [];
          let cursor = index;
          while (cursor < blocks.length && blocks[cursor]?.type === 'keyValue') {
            keyValueGroup.push(blocks[cursor]);
            cursor += 1;
          }

          return (
            <div
              key={`kv-group-${index}`}
              className={
                isDocument
                  ? 'overflow-hidden rounded-xl border border-[#d5e0f5] bg-[#fbfcff] dark:border-[#2a3460] dark:bg-[#0a1028]'
                  : 'overflow-x-auto rounded-sm border border-black dark:border-white'
              }
            >
              <table
                className={
                  isDocument
                    ? 'w-full table-fixed border-collapse text-sm'
                    : 'w-full table-fixed border-collapse text-base'
                }
              >
                <tbody>
                  {keyValueGroup.map((row, rowIndex) => (
                    <tr
                      key={`kv-row-${index}-${rowIndex}`}
                      className={
                        isDocument
                          ? 'border-b border-[#e2e9fb] last:border-b-0 dark:border-[#212e5c]'
                          : 'bg-white even:bg-gray-50 dark:bg-gray-900 dark:even:bg-gray-800/50'
                      }
                    >
                      <td
                        className={
                          isDocument
                            ? 'w-[34%] px-4 py-3 align-top text-xs font-semibold uppercase tracking-wide text-[#627ab1] dark:text-[#93a2d2]'
                            : 'w-[32%] border border-black px-3 py-2 align-top font-semibold text-gray-900 dark:border-white dark:text-gray-100'
                        }
                      >
                        {parseInlineMarkdown(row.label || '')}
                      </td>
                      <td
                        className={
                          isDocument
                            ? 'px-4 py-3 align-top break-words text-[#1f3a73] dark:text-[#e6ebff]'
                            : 'border border-black px-3 py-2 align-top break-words dark:border-white'
                        }
                      >
                        {renderKeyValueCell(row.label || '', row.value || '')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={`list-${index}`} className="list-disc pl-6 space-y-1">
              {block.items.map((item, itemIndex) => (
                <li key={`li-${index}-${itemIndex}`}>{parseInlineMarkdown(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'table') {
          const tableLines = block.lines || [];
          const headers = splitTableCells(tableLines[0] || '');
          const hasDivider = MARKDOWN_TABLE_DIVIDER.test(tableLines[1] || '');
          const rowLines = hasDivider ? tableLines.slice(2) : tableLines.slice(1);
          const rows = rowLines.map(splitTableCells);

          return (
            <div
              key={`table-${index}`}
              className={
                isDocument
                  ? 'overflow-x-auto rounded-xl border border-[#d5e0f5] dark:border-[#2a3460]'
                  : 'overflow-x-auto rounded-sm border border-black dark:border-white'
              }
            >
              <table
                className={
                  isDocument
                    ? 'w-full table-fixed border-collapse text-sm'
                    : 'w-full table-fixed border-collapse text-base'
                }
              >
                <thead className={isDocument ? 'bg-[#eef3ff] dark:bg-[#121d46]' : 'bg-gray-100 dark:bg-gray-800'}>
                  <tr>
                    {headers.map((header, headerIndex) => (
                      <th
                        key={`th-${index}-${headerIndex}`}
                        className={
                          isDocument
                            ? 'border-b border-[#d5e0f5] px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-[#3c5a95] dark:border-[#2a3460] dark:text-[#c9d3f8]'
                            : 'border border-black px-3 py-2 text-left font-semibold text-gray-900 dark:border-white dark:text-gray-100'
                        }
                      >
                        {parseInlineMarkdown(header)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rowIndex) => (
                    <tr
                      key={`tr-${index}-${rowIndex}`}
                      className={
                        isDocument
                          ? 'border-b border-[#e2e9fb] last:border-b-0 even:bg-[#fbfcff] dark:border-[#212e5c] dark:even:bg-[#0a1028]'
                          : 'bg-white even:bg-gray-50 dark:bg-gray-900 dark:even:bg-gray-800/50'
                      }
                    >
                      {headers.map((_, colIndex) => (
                        <td
                          key={`td-${index}-${rowIndex}-${colIndex}`}
                          className={
                            isDocument
                              ? 'px-4 py-3 align-top break-words text-[#1f3a73] dark:text-[#e6ebff]'
                              : 'border border-black px-3 py-2 align-top break-words dark:border-white'
                          }
                        >
                          {parseInlineMarkdown(row[colIndex] || '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p key={`p-${index}`} className="leading-6">
            {parseInlineMarkdown(block.text)}
          </p>
        );
      })}
    </div>
  );
}
