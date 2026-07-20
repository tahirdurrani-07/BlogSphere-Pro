const express = require("express");

const {
  getProfile,
  updateProfile,
  changePassword,
  getBookmarks,
  getDashboardStats,
} = require("../controllers/userController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// ==========================================
// User Dashboard
// ==========================================

router.get(
  "/dashboard",
  protect,
  authorizeRoles("author", "reader", "admin"),
  getDashboardStats
);

// ==========================================
// User Profile
// ==========================================

router.get(
  "/profile",
  protect,
  authorizeRoles("author", "reader", "admin"),
  getProfile
);

router.put(
  "/profile",
  protect,
  authorizeRoles("author", "reader", "admin"),
  upload.single("image"),
  updateProfile
);

router.put(
  "/change-password",
  protect,
  authorizeRoles("author", "reader", "admin"),
  changePassword
);

// ==========================================
// User Bookmarks
// ==========================================

router.get(
  "/bookmarks",
  protect,
  authorizeRoles("author", "reader", "admin"),
  getBookmarks
);

module.exports = router;