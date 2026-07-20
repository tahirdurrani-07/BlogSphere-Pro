const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { sanitizeString, normalizeEmail, isStrongPassword } = require("../utils/sanitize");

// ==========================================
// Helper: Validate Email Format
// ==========================================
const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// ==========================================
// Helper: Serialize User Response
// ==========================================
const serializeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio,
  website: user.website,
  github: user.github,
  linkedin: user.linkedin,
  twitter: user.twitter,
  isActive: user.isActive,
  lastLogin: user.lastLogin,
  createdAt: user.createdAt,
});

// ==========================================
// @desc    Register User
// @route   POST /api/auth/register
// @access  Public
// ==========================================
const registerUser = async (req, res) => {
  try {
    let { name, email, password } = req.body;

    // Structured validation for frontend inline errors
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
        errors: {
          name: !name ? "Name is required" : undefined,
          email: !email ? "Email is required" : undefined,
          password: !password ? "Password is required" : undefined,
        },
      });
    }

    name = sanitizeString(name);
    email = normalizeEmail(email);

    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format.",
        errors: { email: "Please enter a valid email address" },
      });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Weak password.",
        errors: {
          password: "Password must be at least 8 characters with uppercase, lowercase, and number",
        },
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(409).json({
        success: false,
        message: "Account already exists.",
        errors: { email: "An account with this email already exists" },
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: "reader",
    });

    const token = generateToken(user._id);

    // Set HttpOnly cookie for enhanced security (optional but recommended)
    res.cookie("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Register Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Login User
// @route   POST /api/auth/login
// @access  Public
// ==========================================
const loginUser = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    email = normalizeEmail(email);

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account disabled. Contact administrator.",
      });
    }

    // Atomic update for lastLogin - avoids full document save
    await User.findByIdAndUpdate(user._id, { $set: { lastLogin: new Date() } });
    user.lastLogin = new Date();

    const token = generateToken(user._id);

    res.cookie("jwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Logout User
// @route   POST /api/auth/logout
// @access  Public
// ==========================================
const logoutUser = async (req, res) => {
  try {
    // Clear the HttpOnly cookie
    res.cookie("jwt", "", {
      httpOnly: true,
      expires: new Date(0),
      sameSite: "strict",
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  } catch (error) {
    console.error("Logout Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// NOTE: getMyProfile, updateMyProfile, changePassword 
// have been moved to userController.js to follow 
// Separation of Concerns and avoid duplication.
// Use routes:
// GET  /api/users/profile
// PUT  /api/users/profile  
// PUT  /api/users/change-password

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
};