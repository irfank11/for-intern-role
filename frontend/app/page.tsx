"use client";

import { useCallback, useMemo, useState } from "react";
import FileDropzone from "@/components/FileDropzone";
import DataTable from "@/components/DataTable";
import ProgressBar from "@/components/ProgressBar";
import SummaryCards from "@/components/SummaryCards";
import StepIndicator from "@/components/StepIndicator";
import ThemeToggle from "@/components/ThemeToggle";
import { parseCsvFile, ParsedCsv } from "@/lib/csv";
import { importCsv } from "@/lib/api";
import { AppStep, CRM_FIELD_KEYS, ImportResult } from "@/lib/types";

export default function Home() {
  const [step, setStep] = useState<AppStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ParsedCsv | null>(null);
  const [progress, setProgress] = useState({ batch: 0, totalBatches: 0 });
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resultTab, setResultTab] = useState<"imported" | "skipped">("imported");

  const handleFileAccepted = useCallback(async (selectedFile: File) => {
    setError(null);
    try {
      const csv = await parseCsvFile(selectedFile);
      setFile(selectedFile);
      setParsed(csv);
      setStep("preview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read this CSV file.");
    }
  }, []);

  const handleConfirmImport = useCallback(async () => {
    if (!file) return;
    setError(null);
    setStep("processing");
    setProgress({ batch: 0, totalBatches: 0 });
    try {
      const res = await importCsv(file, (p) => setProgress(p));
      setResult(res);
      setResultTab("imported");
      setStep("result");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed. Please try again.");
      setStep("preview");
    }
  }, [file]);

  const handleStartOver = useCallback(() => {
    setFile(null);
    setParsed(null);
    setResult(null);
    setError(null);
    setProgress({ batch: 0, totalBatches: 0 });
    setStep("upload");
  }, []);

  const skippedRows = useMemo(
    () =>
      (result?.skipped ?? []).map((s) => ({
        reason: s.reason,
        ...s.row,
      })),
    [result]
  );

  const skippedColumns = useMemo(() => {
    if (skippedRows.length === 0) return ["reason"];
    const rowKeys = Object.keys(skippedRows[0]).filter((k) => k !== "reason");
    return ["reason", ...rowKeys];
  }, [skippedRows]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-ember-600 dark:text-ember-400">
            GrowEasy
          </p>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-mist-100 sm:text-3xl">
            CRM Lead Importer
          </h1>
        </div>
        <ThemeToggle />
      </header>

      <div className="mb-8 rounded-2xl border border-ink-700/10 bg-white p-4 shadow-card dark:border-mist-100/10 dark:bg-ink-800 sm:p-5">
        <StepIndicator current={step} />
      </div>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          <span className="font-semibold">Something went wrong: </span>
          {error}
        </div>
      )}

      {step === "upload" && (
        <section className="rounded-2xl border border-ink-700/10 bg-white p-6 shadow-card dark:border-mist-100/10 dark:bg-ink-800 sm:p-8">
          <h2 className="mb-1 font-display text-lg font-semibold text-ink-900 dark:text-mist-100">
            Upload your leads CSV
          </h2>
          <p className="mb-6 text-sm text-ink-700/60 dark:text-mist-100/60">
            Any layout works — Facebook Lead Ads, Google Ads, Excel exports, real-estate CRM
            exports, or a manually created spreadsheet.
          </p>
          <FileDropzone onFileAccepted={handleFileAccepted} onError={setError} />
        </section>
      )}

      {step === "preview" && parsed && file && (
        <section className="rounded-2xl border border-ink-700/10 bg-white p-6 shadow-card dark:border-mist-100/10 dark:bg-ink-800 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-mist-100">
                Preview: {file.name}
              </h2>
              <p className="text-sm text-ink-700/60 dark:text-mist-100/60">
                Showing {parsed.rows.length} row{parsed.rows.length === 1 ? "" : "s"} exactly as
                uploaded. No AI processing has happened yet.
              </p>
            </div>
            <button
              onClick={handleStartOver}
              className="text-sm font-medium text-ink-700/60 underline-offset-2 hover:text-ember-600 hover:underline dark:text-mist-100/60"
            >
              Choose a different file
            </button>
          </div>

          <DataTable columns={parsed.headers} rows={parsed.rows} />

          <div className="mt-6 flex justify-end">
            <button
              onClick={handleConfirmImport}
              className="rounded-xl bg-ember-500 px-6 py-3 font-display text-sm font-semibold text-white shadow-card transition hover:bg-ember-600 active:scale-[0.98]"
            >
              Confirm &amp; Import with AI
            </button>
          </div>
        </section>
      )}

      {step === "processing" && (
        <section className="rounded-2xl border border-ink-700/10 bg-white p-6 shadow-card dark:border-mist-100/10 dark:bg-ink-800 sm:p-8">
          <ProgressBar batch={progress.batch} totalBatches={progress.totalBatches || 1} />
        </section>
      )}

      {step === "result" && result && (
        <section className="space-y-6">
          <SummaryCards
            totalRows={result.totalRows}
            totalImported={result.totalImported}
            totalSkipped={result.totalSkipped}
          />

          <div className="rounded-2xl border border-ink-700/10 bg-white p-6 shadow-card dark:border-mist-100/10 dark:bg-ink-800 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2 rounded-xl bg-mist-100 p-1 dark:bg-ink-700">
                <button
                  onClick={() => setResultTab("imported")}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                    resultTab === "imported"
                      ? "bg-white text-ink-900 shadow-sm dark:bg-ink-800 dark:text-mist-100"
                      : "text-ink-700/60 dark:text-mist-100/60"
                  }`}
                >
                  Imported ({result.totalImported})
                </button>
                <button
                  onClick={() => setResultTab("skipped")}
                  className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                    resultTab === "skipped"
                      ? "bg-white text-ink-900 shadow-sm dark:bg-ink-800 dark:text-mist-100"
                      : "text-ink-700/60 dark:text-mist-100/60"
                  }`}
                >
                  Skipped ({result.totalSkipped})
                </button>
              </div>
              <button
                onClick={handleStartOver}
                className="rounded-xl border border-ink-700/15 px-4 py-2 text-sm font-medium text-ink-700 transition hover:border-ember-400/50 hover:text-ember-600 dark:border-mist-100/15 dark:text-mist-100"
              >
                Import another file
              </button>
            </div>

            {resultTab === "imported" ? (
              <DataTable
                columns={[...CRM_FIELD_KEYS]}
                rows={result.imported}
                emptyMessage="No records were successfully imported."
              />
            ) : (
              <DataTable
                columns={skippedColumns}
                rows={skippedRows}
                emptyMessage="Nothing was skipped — every row had a usable email or mobile number."
              />
            )}
          </div>
        </section>
      )}

      <footer className="mt-12 text-center text-xs text-ink-700/40 dark:text-mist-100/40">
        AI-powered CSV Importer · Built for GrowEasy
      </footer>
    </main>
  );
}
