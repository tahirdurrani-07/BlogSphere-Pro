const jwt = require("jsonwebtoken");

// ==========================================
// Generate JWT Token
// ==========================================
const generateToken = (id) => {
  if (!id) {
    throw new Error("User ID is required to generate token.");
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined.");
  }

  return jwt.sign(
    {
      id,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || "7d",
      issuer: "BlogSphere Pro",
      audience: "BlogSphere Users",
    }
  );
};

// ==========================================
// Export Utility
// ==========================================
module.exports = generateToken;