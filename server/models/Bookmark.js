const mongoose = require("mongoose");

// ==========================================
// Bookmark Schema
// ==========================================
const bookmarkSchema = new mongoose.Schema(
  {
    // ==========================================
    // User Reference
    // ==========================================
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required."],
      index: true,
    },

    // ==========================================
    // Post Reference
    // ==========================================
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: [true, "Post is required."],
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ==========================================
// Prevent Duplicate Bookmarks
// One user can bookmark one post only once.
// ==========================================
bookmarkSchema.index({ user: 1, post: 1 }, { unique: true });

// ==========================================
// Export Model
// ==========================================
module.exports = mongoose.model("Bookmark", bookmarkSchema);