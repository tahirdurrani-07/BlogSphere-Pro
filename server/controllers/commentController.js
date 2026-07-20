const Post = require("../models/Post");
const { sanitizeString } = require("../utils/sanitize");

// ==========================================
// Helper: Build Threaded Comments Tree
// ==========================================
const buildCommentTree = (comments) => {
  const map = new Map();
  const roots = [];

  // First pass: create map and initialize replies array
  comments.forEach((c) => {
    const commentObj = c.toObject ? c.toObject() : c;
    commentObj.replies = [];
    map.set(commentObj._id.toString(), commentObj);
  });

  // Second pass: link children to parents
  comments.forEach((c) => {
    const id = c._id.toString();
    const parentId = c.parentCommentId?.toString();

    if (parentId && map.has(parentId)) {
      map.get(parentId).replies.push(map.get(id));
    } else {
      roots.push(map.get(id));
    }
  });

  return roots;
};

// ==========================================
// @desc    Get All Comments of a Post (Threaded)
// @route   GET /api/posts/:id/comments
// @access  Public
// ==========================================
const getPostComments = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).select("comments status");

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found." });
    }

    // Only show comments for published posts (or if author viewing own draft)
    // This check assumes middleware already handles auth for drafts
    
    // Populate user details and sort at DB level
    await post.populate({
      path: "comments.user",
      select: "name avatar role",
    });

    // Sort by newest first at DB level before building tree
    const sortedComments = [...post.comments].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    const threadedComments = buildCommentTree(sortedComments);

    return res.status(200).json({
      success: true,
      count: post.comments.length,
      comments: threadedComments,
    });
  } catch (error) {
    console.error("Get Comments Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Add Comment / Reply
// @route   POST /api/posts/:id/comments
// @access  Private
// ==========================================
const addComment = async (req, res) => {
  try {
    let { content, parentCommentId } = req.body;

    // Validation
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: "Comment content is required." });
    }

    content = sanitizeString(content.trim());

    if (content.length > 1000) {
      return res.status(400).json({ success: false, message: "Comment cannot exceed 1000 characters." });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found." });
    }

    // Prevent comments on unpublished posts (unless author)
    if (post.status !== "published" && post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Cannot comment on this post." });
    }

    // Validate parent comment exists if replying
    if (parentCommentId) {
      const parentExists = post.comments.some(
        (c) => c._id.toString() === parentCommentId
      );
      if (!parentExists) {
        return res.status(400).json({ success: false, message: "Parent comment not found." });
      }
    }

    const newComment = {
      user: req.user._id,
      content,
      parentCommentId: parentCommentId || null,
      createdAt: new Date(),
    };

    post.comments.push(newComment);
    await post.save();

    // Populate only the newly added comment instead of all
    const savedComment = post.comments[post.comments.length - 1];
    await savedComment.populate("user", "name avatar role");

    return res.status(201).json({
      success: true,
      message: parentCommentId ? "Reply added successfully." : "Comment added successfully.",
      comment: savedComment,
    });
  } catch (error) {
    console.error("Add Comment Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Update Comment
// @route   PUT /api/comments/:id
// @access  Private
// ==========================================
const updateComment = async (req, res) => {
  try {
    let { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: "Comment content is required." });
    }

    content = sanitizeString(content.trim());

    if (content.length > 1000) {
      return res.status(400).json({ success: false, message: "Comment cannot exceed 1000 characters." });
    }

    // Find comment across all posts (since route is /api/comments/:id)
    const post = await Post.findOne({ "comments._id": req.params.id });

    if (!post) {
      return res.status(404).json({ success: false, message: "Comment not found." });
    }

    const comment = post.comments.id(req.params.id);

    // Ownership OR Admin check
    const isOwner = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: "Not authorized to update this comment." });
    }

    comment.content = content;
    comment.updatedAt = new Date();

    await post.save();
    await comment.populate("user", "name avatar role");

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully.",
      comment,
    });
  } catch (error) {
    console.error("Update Comment Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Delete Comment
// @route   DELETE /api/comments/:id
// @access  Private
// ==========================================
const deleteComment = async (req, res) => {
  try {
    const post = await Post.findOne({ "comments._id": req.params.id });

    if (!post) {
      return res.status(404).json({ success: false, message: "Comment not found." });
    }

    const comment = post.comments.id(req.params.id);

    const isOwner = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";
    const isPostAuthor = post.author.toString() === req.user._id.toString();

    // Owner, Admin, OR Post Author can delete
    if (!isOwner && !isAdmin && !isPostAuthor) {
      return res.status(403).json({ success: false, message: "Not authorized to delete this comment." });
    }

    // Also delete all replies to this comment
    const commentIdStr = comment._id.toString();
    post.comments = post.comments.filter(
      (c) => c._id.toString() !== commentIdStr && c.parentCommentId?.toString() !== commentIdStr
    );

    await post.save();

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Comment Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

module.exports = {
  getPostComments,
  addComment,
  updateComment,
  deleteComment,
};