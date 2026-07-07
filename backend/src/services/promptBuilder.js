const { CRM_FIELDS, ALLOWED_STATUS, ALLOWED_SOURCE } = require("../config/crmSchema");

function buildExtractionPrompt(batchRows) {
  const fieldDocs = CRM_FIELDS.map(
    (f) => `- "${f.key}": ${f.description}`
  ).join("\n");

  return `You are a data-mapping engine for a CRM system called GrowEasy. You will be given an array of raw lead records extracted from a CSV file. The CSV can come from ANY source (Facebook Lead Ads, Google Ads, Excel exports, real-estate CRMs, sales reports, manually created sheets, etc.) so the column names, casing, language, and layout will vary every time. Your job is to intelligently map the available fields into the fixed GrowEasy CRM schema below, using context and reasoning rather than exact string matching on header names.

TARGET CRM FIELDS (output MUST only use these keys, all as strings):
${fieldDocs}

STRICT RULES:
1. "crm_status" may ONLY be one of: ${ALLOWED_STATUS.join(", ")}. If nothing in the row confidently indicates one of these, output an empty string "".
2. "data_source" may ONLY be one of: ${ALLOWED_SOURCE.join(", ")}. If nothing confidently matches, output an empty string "".
3. "created_at" must be a string parseable by JavaScript's \`new Date(value)\`. Reformat any date you find into "YYYY-MM-DD HH:mm:ss" (use "00:00:00" if no time is given). If no date exists at all, output "".
4. If a row contains MULTIPLE email addresses, use only the first as "email" and append the rest into "crm_note" (e.g. "Additional email: x@y.com").
5. If a row contains MULTIPLE phone/mobile numbers, use only the first as "mobile_without_country_code" (digits only, no spaces/dashes/parentheses) and append the rest into "crm_note" (e.g. "Additional phone: 9876543210").
6. Use "crm_note" as a catch-all for remarks, follow-up notes, additional comments, and any other useful info from the row that doesn't fit a specific field. If multiple such pieces of info exist, combine them into one string separated by " | ". Never introduce a raw newline character inside crm_note or any other field - if you must represent a line break, use the two characters backslash-n.
7. Every output object MUST also include a boolean field "has_contact" that is true if EITHER a usable email OR a usable mobile number was found for that row, and false if NEITHER was found. Be conservative: obviously invalid values (empty string, "N/A", "-", "null") do not count as usable.
8. Return exactly one output object per input row, in the SAME ORDER as the input array. Do not skip, merge, or reorder rows yourself - the caller will decide what to do with rows that have has_contact = false.
9. Do not invent data that is not present or reasonably inferable from the row. Leave a field as "" if you are not reasonably confident.
10. Output ONLY a raw JSON array of objects. No markdown code fences, no explanations, no surrounding text - the response must start with "[" and end with "]".

Each output object must have exactly these keys: ${CRM_FIELDS.map((f) => `"${f.key}"`).join(", ")}, "has_contact".

INPUT ROWS (raw CSV data, ${batchRows.length} rows):
${JSON.stringify(batchRows)}

Respond with the JSON array now.`;
}

module.exports = { buildExtractionPrompt };
