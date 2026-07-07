"use client";

import { useCallback, useRef, useState } from "react";
import { validateCsvFile } from "@/lib/csv";

interface Props {
  onFileAccepted: (file: File) => void;
  onError: (message: string) => void;
  disabled?: boolean;
}

export default function FileDropzone({ onFileAccepted, onError, disabled }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    (file: File | undefined | null) => {
      if (!file) return;
      const error = validateCsvFile(file);
      if (error) {
        onError(error);
        return;
      }
      onFileAccepted(file);
    },
    [onFileAccepted, onError]
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        if (disabled) return;
        handleFile(e.dataTransfer.files?.[0]);
      }}
      onClick={() => !disabled && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
      }}
      className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition
        ${isDragging ? "border-ember-500 bg-ember-50 dark:bg-ember-500/10" : "border-ink-700/15 bg-white hover:border-ember-400/60 dark:border-mist-100/15 dark:bg-ink-800"}
        ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ember-50 text-ember-600 transition group-hover:scale-105 dark:bg-ember-500/15">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 16V4M12 4l-4 4M12 4l4 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 16v3a2 2 0 002 2h12a2 2 0 002-2v-3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <p className="font-display text-lg font-semibold text-ink-900 dark:text-mist-100">
        Drop your CSV file here
      </p>
      <p className="mt-1 text-sm text-ink-700/60 dark:text-mist-100/60">
        or click to browse files
      </p>
      <p className="mt-4 rounded-full bg-mist-100 px-3 py-1 text-xs text-ink-700/60 dark:bg-ink-700 dark:text-mist-100/60">
        Supported file: .csv (max 5MB)
      </p>
    </div>
  );
}
