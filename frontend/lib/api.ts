import { ImportResult, StreamEvent } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface ImportProgress {
  batch: number;
  totalBatches: number;
}

/**
 * Uploads the CSV file to the backend and streams progress via NDJSON.
 * Calls onProgress for every batch the backend completes, and resolves
 * with the final ImportResult once the stream ends.
 */
export async function importCsv(
  file: File,
  onProgress: (progress: ImportProgress) => void
): Promise<ImportResult> {
  const formData = new FormData();
  formData.append("file", file);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/leads/import`, {
      method: "POST",
      body: formData,
    });
  } catch (err) {
    throw new Error(
      `Could not reach the backend at ${API_BASE}. Make sure the backend server is running and NEXT_PUBLIC_API_URL is correct.`
    );
  }

  if (!response.ok) {
    let message = `Import failed (HTTP ${response.status}).`;
    try {
      const data = await response.json();
      if (data?.message) message = data.message;
    } catch {
      /* response wasn't JSON, keep default message */
    }
    throw new Error(message);
  }

  if (!response.body) {
    throw new Error("The server response could not be read.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalResult: ImportResult | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line) as StreamEvent;

      if (event.type === "progress") {
        onProgress({ batch: event.batch, totalBatches: event.totalBatches });
      } else if (event.type === "result") {
        const { type, ...rest } = event;
        finalResult = rest;
      } else if (event.type === "error") {
        throw new Error(event.message);
      }
    }
  }

  if (!finalResult) {
    throw new Error("The import finished without returning a result. Please try again.");
  }
  return finalResult;
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}
