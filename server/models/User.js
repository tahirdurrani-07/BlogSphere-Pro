const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    // ======================================================
    // Basic Information
    // ======================================================
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [3, "Name must be at least 3 characters"],
      maxlength: [50, "Name cannot exceed 50 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      // More reliable email validation
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"], // Aligned with isStrongPassword()
      maxlength: [100, "Password is too long"],
      select: false,
    },

    // ======================================================
    // Profile
    // ======================================================
    avatar: {
      type: String,
      default: "",
      trim: true,
    },

    bio: {
      type: String,
      default: "",
      trim: true,
      maxlength: [300, "Bio cannot exceed 300 characters"],
    },

    // ======================================================
    // Role (Task Spec: Default should be 'reader')
    // ======================================================
    role: {
      type: String,
      enum: ["reader", "author", "admin"],
      default: "reader", // ← FIXED: New users are readers by default
    },

    // ======================================================
    // Social Links
    // ======================================================
    website: { type: String, default: "", trim: true },
    github: { type: String, default: "", trim: true },
    linkedin: { type: String, default: "", trim: true },
    twitter: { type: String, default: "", trim: true },

    // ======================================================
    // Bookmarks (Fixed Array Syntax)
    // ======================================================
    bookmarks: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
    }],

    // ======================================================
    // Status & Activity
    // ======================================================
    isActive: {
      type: Boolean,
      default: true,
    },

    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ======================================================
// Optimized Indexes
// ======================================================
userSchema.index({ email: 1 });       // Already unique, but explicit for clarity
userSchema.index({ role: 1 });        // RBAC queries optimization
userSchema.index({ createdAt: -1 });  // Admin user listing

// ======================================================
// Password Hashing (Pre-Save Hook)
// ======================================================
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// ======================================================
// Instance Methods
// ======================================================
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Returns safe user object without sensitive fields
 * Use this in all controllers instead of manual serialization
 */
userSchema.methods.toSafeObject = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    avatar: this.avatar,
    bio: this.bio,
    role: this.role,
    website: this.website,
    github: this.github,
    linkedin: this.linkedin,
    twitter: this.twitter,
    totalBookmarks: this.bookmarks?.length || 0,
    isActive: this.isActive,
    lastLogin: this.lastLogin,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

// ======================================================
// Virtuals
// ======================================================
userSchema.virtual("totalBookmarks").get(function () {
  return this.bookmarks?.length || 0;
});

// ======================================================
// Export Model
// ======================================================
module.exports = mongoose.model("User", userSchema);