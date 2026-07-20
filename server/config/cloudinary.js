const cloudinary = require("cloudinary").v2;

// ==========================================
// Validate Environment Variables
// ==========================================
const requiredEnvVars = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

for (const variable of requiredEnvVars) {
  if (!process.env[variable]) {
    throw new Error(`Missing required environment variable: ${variable}`);
  }
}

// ==========================================
// Configure Cloudinary
// ==========================================
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

// ==========================================
// Verify Configuration (Development Only)
// ==========================================
if (process.env.NODE_ENV === "development") {
  console.log("✅ Cloudinary configured successfully.");
}

// ==========================================
// Export
// ==========================================
module.exports = cloudinary;