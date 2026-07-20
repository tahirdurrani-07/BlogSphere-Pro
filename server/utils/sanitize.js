// ==========================================
// Sanitize String
// ==========================================
const sanitizeString = (value) => {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim();
};

// ==========================================
// Strong Password Validation
// Minimum:
// - 8 characters
// - 1 uppercase
// - 1 lowercase
// - 1 number
// ==========================================
const isStrongPassword = (password) => {
  if (typeof password !== "string") {
    return false;
  }

  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);
};

// ==========================================
// Normalize Email
// ==========================================
const normalizeEmail = (email) => {
  return sanitizeString(email).toLowerCase();
};

// ==========================================
// Export
// ==========================================
module.exports = {
  sanitizeString,
  isStrongPassword,
  normalizeEmail,
};