const { body } = require("express-validator");

// ==========================================
// Create Post Validator
// ==========================================
const createPostValidator = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required.")
    .isLength({ min: 5, max: 150 })
    .withMessage("Title must be between 5 and 150 characters."),

  body("content")
    .trim()
    .notEmpty()
    .withMessage("Content is required.")
    .isLength({ min: 20 })
    .withMessage("Content must be at least 20 characters."),

  body("category")
    .trim()
    .notEmpty()
    .withMessage("Category is required.")
    .isLength({ min: 2, max: 50 })
    .withMessage("Category must be between 2 and 50 characters."),

  body("tags")
    .optional({ nullable: true })
    .custom((value) => {
      if (
        Array.isArray(value) ||
        typeof value === "string" ||
        value === undefined
      ) {
        return true;
      }

      throw new Error(
        "Tags must be an array or comma-separated string."
      );
    }),

  body("metaTitle")
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage("Meta title cannot exceed 150 characters."),

  body("metaDescription")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Meta description cannot exceed 300 characters."),

  body("featured")
    .optional()
    .isBoolean()
    .withMessage("Featured must be true or false."),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be true or false."),
];

// ==========================================
// Update Post Validator
// ==========================================
const updatePostValidator = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 5, max: 150 })
    .withMessage("Title must be between 5 and 150 characters."),

  body("content")
    .optional()
    .trim()
    .isLength({ min: 20 })
    .withMessage("Content must be at least 20 characters."),

  body("category")
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Category must be between 2 and 50 characters."),

  body("tags")
    .optional({ nullable: true })
    .custom((value) => {
      if (
        Array.isArray(value) ||
        typeof value === "string" ||
        value === undefined
      ) {
        return true;
      }

      throw new Error(
        "Tags must be an array or comma-separated string."
      );
    }),

  body("metaTitle")
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage("Meta title cannot exceed 150 characters."),

  body("metaDescription")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("Meta description cannot exceed 300 characters."),

  body("featured")
    .optional()
    .isBoolean()
    .withMessage("Featured must be true or false."),

  body("isPublished")
    .optional()
    .isBoolean()
    .withMessage("isPublished must be true or false."),
];

// ==========================================
// Export Validators
// ==========================================
module.exports = {
  createPostValidator,
  updatePostValidator,
};