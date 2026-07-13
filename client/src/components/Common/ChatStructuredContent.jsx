/**
 * Lightweight structured chat renderer (headings, lists, tables, bold).
 * Softer than ReportMarkdownView — suited to ECI / PCI / PRI bubbles.
 */

const TABLE_LINE = /^\s*\|.*\|\s*$/;
const TABLE_DIVIDER = /^\s*\|?(\s*:?-{3,}:?\s*\|)+\s*$/;

function parseInline(text) {
  const parts = String(text || '')
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .filter(Boolean);

  return parts.map((part, index) => {
    if (/^\*\*[^*]+\*\*$/.test(part)) {
      return (
        <strong key={`b-${index}`} className="font-semibold text-inherit">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (/^`[^`]+`$/.test(part)) {
      return (
        <code
          key={`c-${index}`}
          className="rounded bg-black/5 px-1 py-0.5 font-mono text-[0.85em] dark:bg-white/10"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={`t-${index}`}>{part}</span>;
  });
}

function splitCells(line) {
  return String(line || '')
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function buildBlocks(markdown) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i] || '';
    const line = raw.trim();
    if (!line) continue;

    if (TABLE_LINE.test(line)) {
      const tableLines = [line];
      while (i + 1 < lines.length && TABLE_LINE.test((lines[i + 1] || '').trim())) {
        tableLines.push(lines[i + 1].trim());
        i += 1;
      }
      blocks.push({ type: 'table', lines: tableLines });
      continue;
    }

    if (line === '---' || line === '***') {
      blocks.push({ type: 'divider' });
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      blocks.push({ type: 'heading', level: heading[1].length, text: heading[2].trim() });
      continue;
    }

    // Numbered list: 1. item
    if (/^\d+\.\s+/.test(line)) {
      const items = [line.replace(/^\d+\.\s+/, '').trim()];
      while (i + 1 < lines.length && /^\d+\.\s+/.test((lines[i + 1] || '').trim())) {
        items.push((lines[i + 1] || '').trim().replace(/^\d+\.\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'ordered', items });
      continue;
    }

    // Bullet list: - item or * item
    if (/^[-*•]\s+/.test(line)) {
      const items = [line.replace(/^[-*•]\s+/, '').trim()];
      while (i + 1 < lines.length && /^[-*•]\s+/.test((lines[i + 1] || '').trim())) {
        items.push((lines[i + 1] || '').trim().replace(/^[-*•]\s+/, '').trim());
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    blocks.push({ type: 'paragraph', text: line });
  }

  return blocks;
}

const HEADING_CLASS = {
  1: 'text-base font-bold tracking-tight text-inherit',
  2: 'text-[0.95rem] font-bold tracking-tight text-inherit',
  3: 'text-sm font-semibold text-inherit',
  4: 'text-sm font-semibold text-inherit opacity-90',
};

export default function ChatStructuredContent({ content, typing = false, className = '' }) {
  const text = String(content || '').replace(/\n*\[Content truncated[^\]]*\]\s*/gi, '').trim();
  const blocks = buildBlocks(text);

  if (!text) {
    return typing ? (
      <p className={`text-sm leading-relaxed ${className}`.trim()}>
        <span
          className="inline-block h-[1.05em] w-[2px] animate-pulse bg-current align-text-bottom opacity-80"
          aria-hidden
        />
      </p>
    ) : null;
  }

  // While typing, keep a simple stream so partial markdown does not jump layout.
  if (typing) {
    return (
      <p className={`whitespace-pre-wrap text-sm leading-relaxed ${className}`.trim()}>
        {text}
        <span
          className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] animate-pulse bg-current align-text-bottom opacity-80"
          aria-hidden
        />
      </p>
    );
  }

  return (
    <div className={`space-y-2.5 text-sm leading-relaxed ${className}`.trim()}>
      {blocks.map((block, index) => {
        if (block.type === 'divider') {
          return <hr key={`d-${index}`} className="border-current/15 my-2" />;
        }

        if (block.type === 'heading') {
          const Tag = block.level === 1 ? 'h3' : block.level === 2 ? 'h4' : 'h5';
          return (
            <Tag key={`h-${index}`} className={`${HEADING_CLASS[block.level] || HEADING_CLASS[3]} mt-1`}>
              {parseInline(block.text)}
            </Tag>
          );
        }

        if (block.type === 'list') {
          return (
            <ul key={`ul-${index}`} className="list-disc space-y-1 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={`li-${index}-${itemIndex}`}>{parseInline(item)}</li>
              ))}
            </ul>
          );
        }

        if (block.type === 'ordered') {
          return (
            <ol key={`ol-${index}`} className="list-decimal space-y-1 pl-5">
              {block.items.map((item, itemIndex) => (
                <li key={`oi-${index}-${itemIndex}`}>{parseInline(item)}</li>
              ))}
            </ol>
          );
        }

        if (block.type === 'table') {
          const tableLines = block.lines || [];
          const headers = splitCells(tableLines[0] || '');
          const hasDivider = TABLE_DIVIDER.test(tableLines[1] || '');
          const rows = (hasDivider ? tableLines.slice(2) : tableLines.slice(1)).map(splitCells);

          return (
            <div key={`tb-${index}`} className="overflow-x-auto rounded-lg border border-current/15">
              <table className="min-w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="bg-black/5 dark:bg-white/5">
                    {headers.map((header, hi) => (
                      <th key={`th-${index}-${hi}`} className="border-b border-current/10 px-2.5 py-1.5 font-semibold">
                        {parseInline(header)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, ri) => (
                    <tr key={`tr-${index}-${ri}`} className="even:bg-black/[0.02] dark:even:bg-white/[0.03]">
                      {headers.map((_, ci) => (
                        <td key={`td-${index}-${ri}-${ci}`} className="border-b border-current/8 px-2.5 py-1.5 align-top">
                          {parseInline(row[ci] || '')}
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
          <p key={`p-${index}`} className="leading-relaxed">
            {parseInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}
