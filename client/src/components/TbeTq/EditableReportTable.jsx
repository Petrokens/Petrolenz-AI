function cellInputClass() {
  return 'w-full min-w-[4rem] rounded border border-stone-200 bg-white px-2 py-1 text-xs text-stone-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/40 dark:border-zinc-600 dark:bg-zinc-900 dark:text-stone-100';
}

export default function EditableReportTable({
  columns,
  rows,
  onCellChange,
  onAddRow,
  onRemoveRow,
  emptyLabel = 'No rows yet.',
}) {
  if (!rows?.length) {
    return (
      <div className="rounded-lg border border-dashed border-stone-300 px-4 py-6 text-center text-sm text-stone-500 dark:border-zinc-600 dark:text-zinc-400">
        {emptyLabel}
        {onAddRow ? (
          <button
            type="button"
            onClick={onAddRow}
            className="mt-3 block w-full text-sm font-semibold text-amber-800 hover:underline dark:text-amber-300"
          >
            + Add row
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-stone-200 dark:border-zinc-700">
      <table className="min-w-full border-collapse text-left text-xs">
        <thead>
          <tr className="bg-stone-100 dark:bg-zinc-800">
            {columns.map((col) => (
              <th
                key={col.key}
                className="whitespace-nowrap border-b border-stone-200 px-2 py-2 font-bold text-stone-800 dark:border-zinc-700 dark:text-stone-100"
              >
                {col.label}
              </th>
            ))}
            {onRemoveRow ? <th className="w-10 border-b border-stone-200 px-2 py-2 dark:border-zinc-700" /> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row._key ?? rowIndex} className="odd:bg-white even:bg-stone-50/80 dark:odd:bg-zinc-900 dark:even:bg-zinc-900/60">
              {columns.map((col) => (
                <td key={col.key} className="border-b border-stone-100 px-2 py-1 align-top dark:border-zinc-800">
                  {col.readOnly ? (
                    <span className="text-stone-600 dark:text-zinc-400">{row[col.key]}</span>
                  ) : col.type === 'select' && Array.isArray(col.options) ? (
                    <select
                      value={row[col.key] ?? ''}
                      onChange={(e) => onCellChange(rowIndex, col.key, e.target.value)}
                      className={cellInputClass()}
                    >
                      {col.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={row[col.key] ?? ''}
                      onChange={(e) => onCellChange(rowIndex, col.key, e.target.value)}
                      className={cellInputClass()}
                    />
                  )}
                </td>
              ))}
              {onRemoveRow ? (
                <td className="border-b border-stone-100 px-1 py-1 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => onRemoveRow(rowIndex)}
                    className="text-[10px] font-semibold text-red-600 hover:underline dark:text-red-400"
                  >
                    ×
                  </button>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      {onAddRow ? (
        <button
          type="button"
          onClick={onAddRow}
          className="w-full border-t border-stone-200 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-50 dark:border-zinc-700 dark:text-amber-300 dark:hover:bg-amber-950/30"
        >
          + Add row
        </button>
      ) : null}
    </div>
  );
}
