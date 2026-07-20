const { validationResult } = require("express-validator");

// ==========================================
// Validation Middleware
// ==========================================
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errorCount: errors.array().length,
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
        value: error.value,
      })),
    });
  }

  next();
};

// ==========================================
// Export Middleware
// ==========================================
module.exports = validate;