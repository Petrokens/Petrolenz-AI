import React from 'react';

const MARKDOWN_TABLE_LINE = /^\s*\|.*\|\s*$/;
const MARKDOWN_TABLE_DIVIDER = /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*$/;
const BOLD_KEY_VALUE_LINE = /^\s*\*\*([^*]+):\*\*\s*(.*)\s*$/;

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

const splitTableCells = (line) =>
  String(line || '')
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

export default function ReportMarkdownView({ markdown }) {
  const lines = String(markdown || '').split('\n');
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
      blocks.push({
        type: 'keyValue',
        label: keyValueMatch[1].trim(),
        value: keyValueMatch[2].trim(),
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
    <div className="space-y-4 text-sm text-gray-800 dark:text-gray-200">
      {blocks.map((block, index) => {
        if (block.type === 'divider') {
          return <hr key={`divider-${index}`} className="border-gray-200 dark:border-gray-700" />;
        }

        if (block.type === 'heading') {
          if (block.level === 1) {
            return (
              <h3 key={`h1-${index}`} className="text-xl font-bold text-gray-900 dark:text-white">
                {block.text}
              </h3>
            );
          }
          if (block.level === 2) {
            return (
              <h4 key={`h2-${index}`} className="text-lg font-semibold text-gray-900 dark:text-white">
                {block.text}
              </h4>
            );
          }
          return (
            <h5 key={`h3-${index}`} className="text-base font-semibold text-gray-900 dark:text-white">
              {block.text}
            </h5>
          );
        }

        if (block.type === 'keyValue') {
          return (
            <div
              key={`kv-${index}`}
              className="grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-3 py-2 border-b border-gray-100 dark:border-gray-800"
            >
              <div className="md:col-span-4 font-semibold text-gray-900 dark:text-gray-100">{block.label}</div>
              <div className="md:col-span-8">{parseInlineMarkdown(block.value || '-')}</div>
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
            <div key={`table-${index}`} className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800/80">
                  <tr>
                    {headers.map((header, headerIndex) => (
                      <th
                        key={`th-${index}-${headerIndex}`}
                        className="px-3 py-2 text-left font-semibold text-gray-900 dark:text-gray-100 border-b border-gray-200 dark:border-gray-700"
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
                      className="odd:bg-white even:bg-gray-50/40 dark:odd:bg-gray-900 dark:even:bg-gray-800/40"
                    >
                      {headers.map((_, colIndex) => (
                        <td
                          key={`td-${index}-${rowIndex}-${colIndex}`}
                          className="px-3 py-2 align-top border-b border-gray-100 dark:border-gray-800"
                        >
                          {parseInlineMarkdown(row[colIndex] || '-')}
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
