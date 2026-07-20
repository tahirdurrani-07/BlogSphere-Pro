const { body } = require("express-validator");

// ==========================================
// Register Validator
// ==========================================

const registerValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required.")
    .isLength({ min: 3, max: 50 })
    .withMessage("Name must be between 3 and 50 characters."),

  body("email")
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage("Please enter a valid email address."),

  body("password")
    .trim()
    .isLength({ min: 6, max: 100 })
    .withMessage("Password must be between 6 and 100 characters.")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter.")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter.")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number."),

  body("role")
    .optional()
    .isIn(["author", "reader", "admin"])
    .withMessage("Invalid user role."),
];

// ==========================================
// Login Validator
// ==========================================

const loginValidator = [
  body("email")
    .trim()
    .normalizeEmail()
    .isEmail()
    .withMessage("Please enter a valid email address."),

  body("password")
    .notEmpty()
    .withMessage("Password is required."),
];

// ==========================================
// Change Password Validator
// ==========================================

const changePasswordValidator = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required."),

  body("newPassword")
    .isLength({ min: 6, max: 100 })
    .withMessage("New password must be between 6 and 100 characters.")
    .matches(/[A-Z]/)
    .withMessage("New password must contain at least one uppercase letter.")
    .matches(/[a-z]/)
    .withMessage("New password must contain at least one lowercase letter.")
    .matches(/[0-9]/)
    .withMessage("New password must contain at least one number."),
];

// ==========================================
// Export Validators
// ==========================================

module.exports = {
  registerValidator,
  loginValidator,
  changePasswordValidator,
};