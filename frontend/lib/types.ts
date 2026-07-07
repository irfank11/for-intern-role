export const CRM_FIELD_KEYS = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description",
] as const;

export type CrmFieldKey = (typeof CRM_FIELD_KEYS)[number];

export type CrmRecord = Record<CrmFieldKey, string>;

export interface RawCsvRow {
  [header: string]: string;
}

export interface SkippedRecord {
  row: RawCsvRow;
  reason: string;
}

export interface ImportResult {
  totalRows: number;
  totalImported: number;
  totalSkipped: number;
  imported: CrmRecord[];
  skipped: SkippedRecord[];
}

export interface ProgressEvent {
  type: "progress";
  batch: number;
  totalBatches: number;
}

export interface ResultEvent extends ImportResult {
  type: "result";
}

export interface ErrorEvent {
  type: "error";
  message: string;
}

export type StreamEvent = ProgressEvent | ResultEvent | ErrorEvent;

export type AppStep = "upload" | "preview" | "processing" | "result";
