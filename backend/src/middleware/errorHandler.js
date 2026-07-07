const multer = require("multer");

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error("[error]", err.message);

  if (res.headersSent) {
    // We were mid-stream (NDJSON response) - emit a final error line and close.
    try {
      res.write(JSON.stringify({ type: "error", message: err.message }) + "\n");
    } catch (_) {
      /* noop */
    }
    return res.end();
  }

  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File is too large. Please upload a smaller CSV file.",
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }

  const status = err.status || 500;
  return res.status(status).json({
    success: false,
    message: err.message || "Something went wrong on the server.",
  });
}

module.exports = { errorHandler };
