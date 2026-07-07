interface Props {
  batch: number;
  totalBatches: number;
}

export default function ProgressBar({ batch, totalBatches }: Props) {
  const pct = totalBatches > 0 ? Math.round((batch / totalBatches) * 100) : 0;

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-ember-50 dark:bg-ember-500/15">
        <svg
          className="animate-spin text-ember-600"
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
        >
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
          <path d="M21 12a9 9 0 00-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>
      <p className="font-display text-lg font-semibold text-ink-900 dark:text-mist-100">
        Mapping your leads with AI…
      </p>
      <p className="mt-1 text-sm text-ink-700/60 dark:text-mist-100/60">
        Processing batch {batch} of {totalBatches}
      </p>
      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-mist-100 dark:bg-ink-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-ember-500 to-ember-400 transition-all duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-ink-700/50 dark:text-mist-100/50">{pct}% complete</p>
    </div>
  );
}
