const express = require("express");
const { upload } = require("../middleware/upload");
const { parseCsvBuffer } = require("../services/csvParser");
const { extractLeads } = require("../services/aiExtractor");

const router = express.Router();

/**
 * POST /api/leads/import
 * multipart/form-data, field name "file" containing the CSV.
 *
 * Streams newline-delimited JSON (NDJSON) so the frontend can show real
 * progress while the AI processes batches:
 *   {"type":"progress","batch":1,"totalBatches":4}
 *   ...
 *   {"type":"result","totalImported":37,"totalSkipped":3,"imported":[...],"skipped":[...]}
 * On failure before any data is parsed, responds with a normal JSON error instead.
 */
router.post("/import", upload.single("file"), async (req, res, next) => {
  try {
    if (!req.file) {
      const err = new Error("No file uploaded. Please attach a CSV file under field 'file'.");
      err.status = 400;
      throw err;
    }

    const rows = parseCsvBuffer(req.file.buffer);

    res.setHeader("Content-Type", "application/x-ndjson");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("X-Accel-Buffering", "no");
    if (res.flushHeaders) res.flushHeaders();

    const { imported, skipped } = await extractLeads(rows, {
      onProgress: (progress) => {
        res.write(JSON.stringify({ type: "progress", ...progress }) + "\n");
      },
    });

    res.write(
      JSON.stringify({
        type: "result",
        totalRows: rows.length,
        totalImported: imported.length,
        totalSkipped: skipped.length,
        imported,
        skipped,
      }) + "\n"
    );
    res.end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
