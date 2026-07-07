import Papa from "papaparse";
import { RawCsvRow } from "./types";

export interface ParsedCsv {
  headers: string[];
  rows: RawCsvRow[];
}

const MAX_PREVIEW_ROWS = 200;

/**
 * Parses a CSV File in the browser for preview purposes only.
 * No AI processing happens here - this is purely for the Step 2 preview table.
 */
export function parseCsvFile(file: File): Promise<ParsedCsv> {
  return new Promise((resolve, reject) => {
    Papa.parse<RawCsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim(),
      complete: (results) => {
        if (results.errors && results.errors.length > 0) {
          const critical = results.errors.filter((e) => e.type !== "FieldMismatch");
          if (critical.length > 0) {
            reject(new Error(critical[0].message || "Failed to parse CSV file."));
            return;
          }
        }
        const rows = (results.data as RawCsvRow[]).filter((row) =>
          Object.values(row).some((v) => String(v ?? "").trim() !== "")
        );
        if (rows.length === 0) {
          reject(new Error("This CSV file doesn't contain any data rows."));
          return;
        }
        const headers = results.meta.fields ?? Object.keys(rows[0]);
        resolve({ headers, rows: rows.slice(0, MAX_PREVIEW_ROWS) });
      },
      error: (err) => reject(err),
    });
  });
}

export function validateCsvFile(file: File, maxSizeMb = 5): string | null {
  const isCsv =
    file.name.toLowerCase().endsWith(".csv") ||
    file.type === "text/csv" ||
    file.type === "application/vnd.ms-excel";
  if (!isCsv) {
    return "Only .csv files are supported.";
  }
  if (file.size > maxSizeMb * 1024 * 1024) {
    return `File is larger than ${maxSizeMb}MB. Please upload a smaller CSV file.`;
  }
  if (file.size === 0) {
    return "This file is empty.";
  }
  return null;
}
