interface Props {
  totalRows: number;
  totalImported: number;
  totalSkipped: number;
}

export default function SummaryCards({ totalRows, totalImported, totalSkipped }: Props) {
  const cards = [
    { label: "Total Rows", value: totalRows, accent: "text-ink-900 dark:text-mist-100" },
    { label: "Imported", value: totalImported, accent: "text-emerald-600 dark:text-emerald-400" },
    { label: "Skipped", value: totalSkipped, accent: "text-ember-600 dark:text-ember-400" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-2xl border border-ink-700/10 bg-white p-5 shadow-card dark:border-mist-100/10 dark:bg-ink-800"
        >
          <p className="text-xs font-medium uppercase tracking-wide text-ink-700/50 dark:text-mist-100/50">
            {c.label}
          </p>
          <p className={`mt-2 font-display text-3xl font-bold ${c.accent}`}>{c.value}</p>
        </div>
      ))}
    </div>
  );
}
