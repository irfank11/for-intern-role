const multer = require("multer");

const maxSizeMb = parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 5;

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  const isCsvMime = [
    "text/csv",
    "application/vnd.ms-excel",
    "application/csv",
    "text/plain",
  ].includes(file.mimetype);
  const isCsvExt = file.originalname.toLowerCase().endsWith(".csv");

  if (isCsvMime || isCsvExt) {
    cb(null, true);
  } else {
    const err = new Error("Only .csv files are supported.");
    err.status = 400;
    cb(err);
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxSizeMb * 1024 * 1024 },
});

module.exports = { upload, maxSizeMb };
