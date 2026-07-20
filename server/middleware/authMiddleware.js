const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ======================================================
// Helper: Extract Token from Header or Cookie
// ======================================================
const extractToken = (req) => {
  // Priority: Authorization Header > HttpOnly Cookie
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.split(" ")[1];
  }

  // Fallback to cookie (if cookie-parser is configured)
  if (req.cookies && req.cookies.jwt) {
    return req.cookies.jwt;
  }

  return null;
};

// ======================================================
// Protect Routes Middleware
// ======================================================
const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. Please login first.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not configured.");
      return res.status(500).json({
        success: false,
        message: "Server configuration error.",
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      // Token Expired → Attempt Refresh Flow
      if (error.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Session expired.",
          code: "TOKEN_EXPIRED", // Frontend can detect this for refresh flow
        });
      }

      if (error.name === "JsonWebTokenError") {
        return res.status(401).json({
          success: false,
          message: "Invalid authentication token.",
        });
      }

      return res.status(401).json({
        success: false,
        message: "Authentication failed.",
      });
    }

    // Fetch user WITHOUT .lean() to preserve virtuals & instance methods
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Account has been disabled.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during authentication.",
    });
  }
};

// ======================================================
// Role Authorization Middleware
// ======================================================
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(" or ")}`,
      });
    }

    next();
  };
};

// ======================================================
// Optional Auth (For routes that work with or without login)
// e.g., GET /api/posts/:id - public but needs user context for likes/bookmarks
// ======================================================
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    if (token && process.env.JWT_SECRET) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch {
    // Silently fail - route continues without user context
  }
  next();
};

module.exports = {
  protect,
  authorizeRoles,
  optionalAuth,
};