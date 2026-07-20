const express = require("express");
const router = express.Router();

// Auth Controllers (Register/Login/Logout ONLY)
const {
  registerUser,
  loginUser,
  logoutUser,
} = require("../controllers/authController");

// Validators
const {
  registerValidator,
  loginValidator,
} = require("../validators/authValidator");

// Middleware
const validate = require("../middleware/validateMiddleware");

// ==========================================
// Public Authentication Routes
// Base Path: /api/auth
// ==========================================

// @desc    Register new user
// @route   POST /api/auth/register
router.post("/register", registerValidator, validate, registerUser);

// @desc    Login user
// @route   POST /api/auth/login
router.post("/login", loginValidator, validate, loginUser);

// @desc    Logout user (clears cookie/token)
// @route   POST /api/auth/logout
router.post("/logout", logoutUser);

module.exports = router;