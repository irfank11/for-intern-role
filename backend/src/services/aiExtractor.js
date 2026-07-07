const { CRM_FIELD_KEYS, ALLOWED_STATUS, ALLOWED_SOURCE } = require("../config/crmSchema");
const { buildExtractionPrompt } = require("./promptBuilder");

const providers = {
  gemini: require("./providers/gemini"),
  openai: require("./providers/openai"),
  claude: require("./providers/claude"),
};

function getProvider() {
  const name = (process.env.AI_PROVIDER || "gemini").toLowerCase();
  const provider = providers[name];
  if (!provider) {
    throw new Error(
      `Unknown AI_PROVIDER "${name}". Must be one of: gemini, openai, claude.`
    );
  }
  return { name, provider };
}

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) {
    out.push(arr.slice(i, i + size));
  }
  return out;
}

/** Strips markdown code fences etc. and extracts the JSON array from a raw AI text response. */
function extractJsonArray(rawText, providerName) {
  let text = rawText.trim();
  text = text.replace(/^```json/i, "").replace(/^```/, "").replace(/```$/, "").trim();

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    // Fall back to finding the first [ ... ] block in the text
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start !== -1 && end !== -1 && end > start) {
      parsed = JSON.parse(text.slice(start, end + 1));
    } else {
      throw new Error(`AI (${providerName}) did not return valid JSON.`);
    }
  }

  // OpenAI is asked to wrap the array as { records: [...] } since its JSON mode requires an object
  if (parsed && !Array.isArray(parsed) && Array.isArray(parsed.records)) {
    parsed = parsed.records;
  }

  if (!Array.isArray(parsed)) {
    throw new Error(`AI (${providerName}) response was not a JSON array.`);
  }

  return parsed;
}

function sanitizeRecord(raw) {
  const clean = {};
  for (const key of CRM_FIELD_KEYS) {
    let value = raw && raw[key] != null ? String(raw[key]).trim() : "";
    clean[key] = value;
  }

  if (clean.crm_status && !ALLOWED_STATUS.includes(clean.crm_status)) {
    clean.crm_status = "";
  }
  if (clean.data_source && !ALLOWED_SOURCE.includes(clean.data_source)) {
    clean.data_source = "";
  }

  // Guard against literal newlines breaking the eventual CSV export
  for (const key of CRM_FIELD_KEYS) {
    clean[key] = clean[key].replace(/\r?\n/g, "\\n");
  }

  return clean;
}

/** Independently verify the skip rule in code - never trust the AI's judgement alone. */
function hasUsableContact(record) {
  const isBlank = (v) =>
    !v || ["n/a", "na", "-", "null", "none", "undefined"].includes(v.trim().toLowerCase());
  return !isBlank(record.email) || !isBlank(record.mobile_without_country_code);
}

async function callAiWithRetry(batchRows, maxRetries) {
  const { name, provider } = getProvider();
  let lastError;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const prompt = buildExtractionPrompt(batchRows);
      const rawText = await provider.generate(prompt);
      const parsedArray = extractJsonArray(rawText, name);

      if (parsedArray.length !== batchRows.length) {
        throw new Error(
          `AI returned ${parsedArray.length} records for a batch of ${batchRows.length} input rows.`
        );
      }
      return parsedArray;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

/**
 * Extracts CRM records from raw CSV rows using an AI model, in batches.
 * @param {Array<Object>} rows - raw CSV rows (header -> value)
 * @param {Object} options
 * @param {number} options.batchSize
 * @param {number} options.maxRetries
 * @param {(progress: {batch:number,totalBatches:number}) => void} [options.onProgress]
 */
async function extractLeads(rows, { batchSize, maxRetries, onProgress } = {}) {
  const size = batchSize || parseInt(process.env.AI_BATCH_SIZE, 10) || 15;
  const retries = maxRetries ?? parseInt(process.env.AI_MAX_RETRIES, 10) ?? 2;
  const batches = chunk(rows, size);

  const imported = [];
  const skipped = [];

  for (let i = 0; i < batches.length; i++) {
    const batchRows = batches[i];
    try {
      const aiRecords = await callAiWithRetry(batchRows, retries);

      aiRecords.forEach((aiRecord, idx) => {
        const clean = sanitizeRecord(aiRecord);
        if (hasUsableContact(clean)) {
          imported.push(clean);
        } else {
          skipped.push({
            row: batchRows[idx],
            reason: "No valid email or mobile number found for this record.",
          });
        }
      });
    } catch (err) {
      // Graceful degradation: never let one bad batch fail the whole import.
      batchRows.forEach((row) => {
        skipped.push({
          row,
          reason: `AI extraction failed for this batch: ${err.message}`,
        });
      });
    }

    if (onProgress) {
      onProgress({ batch: i + 1, totalBatches: batches.length });
    }
  }

  return { imported, skipped };
}

module.exports = { extractLeads };
