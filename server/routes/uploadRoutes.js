const express = require("express");

const router = express.Router();

const { uploadImage } = require("../controllers/uploadController");

const upload = require("../middleware/uploadMiddleware");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// ==========================================
// Upload Image
// ==========================================
// Access: Private
// Roles: Author, Reader, Admin
// ==========================================
router.post(
  "/",
  protect,
  authorizeRoles("author", "reader", "admin"),
  upload.single("image"),
  uploadImage
);

// ==========================================
// Export Router
// ==========================================
module.exports = router;