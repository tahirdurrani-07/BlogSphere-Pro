const multer = require("multer");

// ======================================================
// Custom Error Class for File Uploads
// Integrates seamlessly with centralized errorHandler.js
// ======================================================
class FileUploadError extends Error {
  constructor(message, statusCode = 400, field = "file") {
    super(message);
    this.name = "FileUploadError";
    this.statusCode = statusCode;
    this.field = field;
  }
}

// ======================================================
// Memory Storage (Required for Cloudinary Base64 Upload)
// ======================================================
const storage = multer.memoryStorage();

// ======================================================
// Allowed MIME Types (Security Restricted)
// Removed GIF/AVIF to prevent malicious payload embedding
// Task Requirement: Sanitize inputs & prevent XSS
// ======================================================
const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];

// ======================================================
// Magic Bytes Validation Map
// Prevents attackers from renaming .exe/.js to .jpg
// ======================================================
const MAGIC_BYTES = {
  jpeg: ["ffd8ffe0", "ffd8ffe1", "ffd8ffdb"],
  png: "89504e47",
  webp: "52494646", // RIFF container header
};

// ======================================================
// Secure File Filter with Dual Validation
// ======================================================
const fileFilter = (req, file, cb) => {
  const fieldName = req.uploadFieldName || "file";

  // Step 1: Validate MIME Type
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      new FileUploadError(
        "Only JPG, JPEG, PNG, and WEBP images are allowed.",
        400,
        fieldName
      ),
      false
    );
  }

  // Step 2: Validate Magic Bytes (Anti-Spoofing)
  const buffer = file.buffer;
  if (!buffer || buffer.length < 4) {
    return cb(
      new FileUploadError("Invalid or corrupted file.", 400, fieldName),
      false
    );
  }

  const header = buffer.slice(0, 4).toString("hex");
  const isValidSignature =
    MAGIC_BYTES.jpeg.some((sig) => header.startsWith(sig)) ||
    header === MAGIC_BYTES.png ||
    header === MAGIC_BYTES.webp;

  if (!isValidSignature) {
    return cb(
      new FileUploadError(
        "File content does not match its declared type.",
        400,
        fieldName
      ),
      false
    );
  }

  cb(null, true);
};

// ======================================================
// Upload Middleware Factory
// Creates isolated middleware instances per field name
// ======================================================
const createUploadMiddleware = (fieldName, maxFiles = 1) => {
  const upload = multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5 MB strict limit
      files: maxFiles,
    },
  });

  // Wrapper to normalize Multer errors into FileUploadError
  return (req, res, next) => {
    // Attach field name for accurate error reporting
    req.uploadFieldName = fieldName;

    const handler =
      maxFiles > 1
        ? upload.array(fieldName, maxFiles)
        : upload.single(fieldName);

    handler(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
          return next(
            new FileUploadError("File size exceeds 5MB limit.", 400, fieldName)
          );
        }
        if (err.code === "LIMIT_UNEXPECTED_FILE") {
          return next(
            new FileUploadError(`Unexpected field: ${err.field}`, 400, err.field)
          );
        }
        return next(new FileUploadError(err.message, 400, fieldName));
      }

      if (err) return next(err);
      next();
    });
  };
};

// ======================================================
// Pre-configured Instances (Use these in routes)
// ======================================================
const uploadPostCover = createUploadMiddleware("coverImage", 1);
const uploadProfileAvatar = createUploadMiddleware("avatar", 1);

module.exports = {
  uploadPostCover,
  uploadProfileAvatar,
  FileUploadError, // Export for errorHandler.js
};