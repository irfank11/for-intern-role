import { AppStep } from "@/lib/types";

const STEPS: { key: AppStep; label: string }[] = [
  { key: "upload", label: "Upload" },
  { key: "preview", label: "Preview" },
  { key: "processing", label: "AI Mapping" },
  { key: "result", label: "Result" },
];

export default function StepIndicator({ current }: { current: AppStep }) {
  const currentIndex = STEPS.findIndex((s) => s.key === current);

  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {STEPS.map((step, i) => {
        const isDone = i < currentIndex;
        const isActive = i === currentIndex;
        return (
          <li key={step.key} className="flex items-center gap-2 sm:gap-3">
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition
                ${isActive ? "bg-ember-500 text-white" : isDone ? "bg-ember-100 text-ember-700 dark:bg-ember-500/20 dark:text-ember-400" : "bg-mist-100 text-ink-700/40 dark:bg-ink-700 dark:text-mist-100/40"}`}
            >
              {isDone ? "✓" : i + 1}
            </div>
            <span
              className={`hidden text-sm sm:inline ${isActive ? "font-semibold text-ink-900 dark:text-mist-100" : "text-ink-700/50 dark:text-mist-100/50"}`}
            >
              {step.label}
            </span>
            {i < STEPS.length - 1 && (
              <span className="h-px w-4 bg-ink-700/15 sm:w-8 dark:bg-mist-100/15" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
