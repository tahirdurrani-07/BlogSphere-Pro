// ==========================================
// Global Error Handling Middleware
// ==========================================
const errorHandler = (err, req, res, next) => {
  console.error("❌ Error:", err);

  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // ==========================================
  // Invalid MongoDB ObjectId
  // ==========================================
  if (err.name === "CastError") {
    statusCode = 404;
    message = "Resource not found.";
  }

  // ==========================================
  // Duplicate MongoDB Key
  // ==========================================
  if (err.code === 11000) {
    statusCode = 409;
    message = "Duplicate field value entered.";
  }

  // ==========================================
  // Mongoose Validation Error
  // ==========================================
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((value) => value.message)
      .join(", ");
  }

  // ==========================================
  // Invalid JWT
  // ==========================================
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  }

  // ==========================================
  // Expired JWT
  // ==========================================
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired.";
  }

  // ==========================================
  // Multer Errors
  // ==========================================
  if (err.name === "MulterError") {
    statusCode = 400;

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File size exceeds the allowed limit.";
    } else {
      message = err.message;
    }
  }

  // ==========================================
  // Response
  // ==========================================
  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  });
};

// ==========================================
// Export Middleware
// ==========================================
module.exports = errorHandler;