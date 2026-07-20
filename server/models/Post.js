const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    // ==========================================
    // Basic Information
    // ==========================================
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [5, "Title must be at least 5 characters"],
      maxlength: [200, "Title cannot exceed 200 characters"],
    },

    slug: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      index: true,
      // Removed unique: true to prevent collision on same titles
      // Add timestamp suffix in pre-save if needed
    },

    content: {
      type: String,
      required: [true, "Content is required"],
      minlength: [20, "Content must be at least 20 characters"],
    },

    excerpt: {
      type: String,
      default: "",
      trim: true,
      maxlength: [300, "Excerpt cannot exceed 300 characters"],
    },

    coverImage: {
      type: String,
      default: "",
    },

    // ==========================================
    // Category & Tags
    // ==========================================
    category: {
      type: String,
      trim: true,
      default: "General",
      enum: [
        "General", "Technology", "Programming", "Artificial Intelligence",
        "Cyber Security", "Education", "Business", "Lifestyle",
        "Health", "Travel", "Sports", "News",
      ],
    },

    tags: [{
      type: String,
      trim: true,
      lowercase: true,
    }],

    // ==========================================
    // Author
    // ==========================================
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // ==========================================
    // Publishing Status (Task Spec: draft/published)
    // ==========================================
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "published",
      index: true,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    readingTime: {
      type: Number,
      default: 1,
      min: 1,
    },

    // ==========================================
    // Likes
    // ==========================================
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    }],

    // ==========================================
    // Comments (With Threading Support)
    // ==========================================
    comments: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      content: {  // Renamed from 'comment' to match task spec
        type: String,
        required: true,
        trim: true,
        maxlength: [1000, "Comment cannot exceed 1000 characters"],
      },
      parentCommentId: {  // ← ADDED: Required for threading
        type: mongoose.Schema.Types.ObjectId,
        default: null,
      },
      createdAt: {
        type: Date,
        default: Date.now,
      },
      updatedAt: {
        type: Date,
        default: Date.now,
      },
    }],

    // ==========================================
    // Statistics
    // ==========================================
    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    // ==========================================
    // SEO
    // ==========================================
    metaTitle: {
      type: String,
      default: "",
      trim: true,
      maxlength: [60, "Meta title cannot exceed 60 characters"],
    },

    metaDescription: {
      type: String,
      default: "",
      trim: true,
      maxlength: [160, "Meta description cannot exceed 160 characters"],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ==========================================
// Optimized Indexes (Removed Redundant Single-Field)
// ==========================================
postSchema.index({ title: "text", content: "text", excerpt: "text" }); // Text search
postSchema.index({ status: 1, createdAt: -1 }); // Feed query (replaces separate status + createdAt)
postSchema.index({ category: 1, createdAt: -1 }); // Category filter
postSchema.index({ tags: 1 }); // Tag filter
postSchema.index({ author: 1, createdAt: -1 }); // Author's posts
postSchema.index({ views: -1 }); // Trending/sorting

// ==========================================
// Virtuals (Task Spec Compliance)
// ==========================================
postSchema.virtual("likeCount").get(function () {
  return this.likes ? this.likes.length : 0;
});

postSchema.virtual("totalComments").get(function () {
  return this.comments ? this.comments.length : 0;
});

postSchema.set("toJSON", { virtuals: true });
postSchema.set("toObject", { virtuals: true });

// ==========================================
// Pre-Save Hooks
// ==========================================
postSchema.pre("save", function (next) {
  // Generate Slug (with uniqueness safeguard)
  if (this.isModified("title") || !this.slug) {
    const baseSlug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    
    // Append timestamp to avoid collisions
    this.slug = `${baseSlug}-${Date.now().toString(36)}`;
  }

  // Generate Excerpt (strip HTML tags safely)
  if (this.isModified("content") || !this.excerpt) {
    const plainText = this.content.replace(/<[^>]*>/g, "").trim();
    this.excerpt = plainText.length > 200
      ? `${plainText.substring(0, 200)}...`
      : plainText;
  }

  // Calculate Reading Time
  if (this.isModified("content")) {
    const plainText = this.content.replace(/<[^>]*>/g, "").trim();
    const words = plainText.split(/\s+/).filter(Boolean).length;
    this.readingTime = Math.max(1, Math.ceil(words / 200));
  }

  // SEO Defaults
  if (!this.metaTitle) this.metaTitle = this.title;
  if (!this.metaDescription) this.metaDescription = this.excerpt;

  next();
});

module.exports = mongoose.model("Post", postSchema);