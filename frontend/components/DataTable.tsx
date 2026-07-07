interface Props {
  columns: string[];
  rows: Record<string, string>[];
  maxHeight?: string;
  emptyMessage?: string;
  columnLabels?: Record<string, string>;
}

export default function DataTable({
  columns,
  rows,
  maxHeight = "26rem",
  emptyMessage = "No rows to display.",
  columnLabels,
}: Props) {
  if (rows.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-ink-700/15 text-sm text-ink-700/50 dark:border-mist-100/15 dark:text-mist-100/50">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      className="thin-scroll overflow-auto rounded-xl border border-ink-700/10 dark:border-mist-100/10"
      style={{ maxHeight }}
    >
      <table className="w-full min-w-max border-collapse text-left text-sm">
        <thead className="sticky-thead">
          <tr className="bg-mist-100 dark:bg-ink-700">
            {columns.map((col) => (
              <th
                key={col}
                className="whitespace-nowrap border-b border-ink-700/10 px-4 py-3 font-display text-xs font-semibold uppercase tracking-wide text-ink-700/70 dark:border-mist-100/10 dark:text-mist-100/70"
              >
                {columnLabels?.[col] ?? col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              className="border-b border-ink-700/5 last:border-0 hover:bg-mist-50 dark:border-mist-100/5 dark:hover:bg-ink-700/40"
            >
              {columns.map((col) => (
                <td
                  key={col}
                  className="max-w-xs truncate whitespace-nowrap px-4 py-2.5 text-ink-900/90 dark:text-mist-100/90"
                  title={row[col]}
                >
                  {row[col] || <span className="text-ink-700/30 dark:text-mist-100/30">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
