const express = require("express");

const {
  updateComment,
  deleteComment,
} = require("../controllers/commentController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// Comment Routes
// ==========================================

// ==========================================
// Update Comment
// Only logged-in users can update
// ==========================================
router.put(
  "/:id",
  protect,
  authorizeRoles("author", "reader", "admin"),
  updateComment
);

// ==========================================
// Delete Comment
// Only logged-in users can delete
// Admin can delete any comment
// ==========================================
router.delete(
  "/:id",
  protect,
  authorizeRoles("author", "reader", "admin"),
  deleteComment
);

// ==========================================
// Export Router
// ==========================================
module.exports = router;