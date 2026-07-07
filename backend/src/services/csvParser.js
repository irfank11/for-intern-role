const { parse } = require("csv-parse/sync");

/**
 * Parses a CSV file buffer into an array of row objects (header -> value).
 * Does NOT assume fixed column names - whatever headers exist in the file
 * become the object keys, so any CSV layout is supported.
 */
function parseCsvBuffer(buffer) {
  // Strip BOM if present so the first header isn't corrupted
  let text = buffer.toString("utf8");
  if (text.charCodeAt(0) === 0xfeff) {
    text = text.slice(1);
  }

  let records;
  try {
    records = parse(text, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
      bom: true,
    });
  } catch (err) {
    const error = new Error(
      "Could not parse the file as a valid CSV. Please check the file format."
    );
    error.status = 400;
    error.cause = err;
    throw error;
  }

  // Drop rows that are entirely empty (all values blank)
  const cleaned = records.filter((row) =>
    Object.values(row).some((v) => String(v || "").trim() !== "")
  );

  if (cleaned.length === 0) {
    const error = new Error("The CSV file has no data rows to import.");
    error.status = 400;
    throw error;
  }

  return cleaned;
}

module.exports = { parseCsvBuffer };
