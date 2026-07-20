const Post = require("../models/Post");
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

// ==========================================
// Helper Functions
// ==========================================

const escapeRegex = (text = "") => {
  if (!text) return "";
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const parseBoolean = (value, defaultValue = false) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const lower = value.toLowerCase();
    if (lower === "true") return true;
    if (lower === "false") return false;
  }
  return defaultValue;
};

const getPagination = (page, limit) => {
  const currentPage = Math.max(parseInt(page) || 1, 1);
  const currentLimit = Math.min(Math.max(parseInt(limit) || 10, 1), 100);
  return {
    page: currentPage,
    limit: currentLimit,
    skip: (currentPage - 1) * currentLimit,
  };
};

const normalizeTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) {
    return tags.map((t) => t.trim().toLowerCase()).filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  }
  return [];
};

const getPublicId = (imageUrl) => {
  if (!imageUrl) return null;
  try {
    const parts = imageUrl.split("/upload/")[1];
    if (!parts) return null;
    return parts.replace(/^v\d+\//, "").replace(/\.[^.]+$/, "");
  } catch {
    return null;
  }
};

const deleteCloudinaryImage = async (imageUrl) => {
  const publicId = getPublicId(imageUrl);
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary Delete Error:", error.message);
  }
};

const uploadToCloudinary = async (file) => {
  const base64 = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(base64, {
    folder: "blogsphere/post-covers",
    resource_type: "image",
  });
  return result.secure_url;
};

// ==========================================
// Controllers
// ==========================================

const createPost = async (req, res) => {
  try {
    let { title, content, category, tags, isPublished, featured, metaTitle, metaDescription } = req.body;

    if (!title?.trim() || !content?.trim()) {
      return res.status(400).json({ success: false, message: "Title and content are required." });
    }

    let coverImage = "";
    if (req.file) {
      try {
        coverImage = await uploadToCloudinary(req.file);
      } catch (err) {
        return res.status(400).json({ success: false, message: "Image upload failed." });
      }
    }

    const post = await Post.create({
      title: title.trim(),
      content: content.trim(),
      category: category?.trim() || "General",
      tags: normalizeTags(tags),
      coverImage,
      author: req.user._id,
      isPublished: parseBoolean(isPublished, true),
      featured: parseBoolean(featured, false),
      metaTitle: metaTitle?.trim() || "",
      metaDescription: metaDescription?.trim() || "",
    });

    await post.populate("author", "name email avatar role");

    return res.status(201).json({ success: true, message: "Post created successfully.", post });
  } catch (error) {
    console.error("Create Post Error:", error);
    return res.status(500).json({ success: false, message: "Failed to create post.", error: process.env.NODE_ENV === "development" ? error.message : undefined });
  }
};

const getAllPosts = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
    const keyword = escapeRegex(req.query.keyword?.trim());
    const category = req.query.category?.trim();
    const tag = req.query.tag?.trim().toLowerCase();
    const sort = req.query.sort || "latest";

    const filter = { isPublished: true };

    if (keyword) {
      filter.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { content: { $regex: keyword, $options: "i" } },
        { excerpt: { $regex: keyword, $options: "i" } },
      ];
    }

    if (category && category !== "All") filter.category = category;
    if (tag) filter.tags = tag;

    const sortOptions = {
      latest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      popular: { views: -1, createdAt: -1 },
      liked: { likes: -1, createdAt: -1 },
      title: { title: 1 },
    };

    const sortOption = sortOptions[sort] || sortOptions.latest;

    const [totalPosts, posts] = await Promise.all([
      Post.countDocuments(filter),
      Post.find(filter).populate("author", "name email avatar role").sort(sortOption).skip(skip).limit(limit),
    ]);

    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
      count: posts.length,
      posts,
    });
  } catch (error) {
    console.error("Get Posts Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch posts." });
  }
};

const getSinglePost = async (req, res) => {
  try {
    // Atomic increment prevents race conditions on views
    const post = await Post.findOneAndUpdate(
      { _id: req.params.id },
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate("author", "name email avatar role")
      .populate("comments.user", "name email avatar");

    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found." });
    }

    return res.status(200).json({ success: true, post });
  } catch (error) {
    console.error("Get Single Post Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch post." });
  }
};

const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    let coverImage = post.coverImage;
    if (req.file) {
      try {
        const newImageUrl = await uploadToCloudinary(req.file);
        // Only delete old image after successful upload of new one
        if (post.coverImage) await deleteCloudinaryImage(post.coverImage);
        coverImage = newImageUrl;
      } catch (err) {
        return res.status(400).json({ success: false, message: "Image update failed." });
      }
    }

    const { title, content, category, tags, isPublished, featured, metaTitle, metaDescription } = req.body;

    // Fix: Properly handle field updates instead of falsy fallback
    if (title !== undefined) post.title = title.trim();
    if (content !== undefined) post.content = content.trim();
    if (category !== undefined) post.category = category.trim();
    if (tags !== undefined) post.tags = normalizeTags(tags);
    if (isPublished !== undefined) post.isPublished = parseBoolean(isPublished);
    if (featured !== undefined) post.featured = parseBoolean(featured);
    if (metaTitle !== undefined) post.metaTitle = metaTitle.trim();
    if (metaDescription !== undefined) post.metaDescription = metaDescription.trim();
    
    post.coverImage = coverImage;

    await post.save();
    await post.populate("author", "name email avatar role");

    return res.status(200).json({ success: true, message: "Post updated successfully.", post });
  } catch (error) {
    console.error("Update Post Error:", error);
    return res.status(500).json({ success: false, message: "Failed to update post." });
  }
};

const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized." });
    }

    if (post.coverImage) await deleteCloudinaryImage(post.coverImage);
    await post.deleteOne();

    return res.status(200).json({ success: true, message: "Post deleted successfully." });
  } catch (error) {
    console.error("Delete Post Error:", error);
    return res.status(500).json({ success: false, message: "Failed to delete post." });
  }
};

const getMyPosts = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
    const userId = req.user._id;

    const [totalPosts, posts, user] = await Promise.all([
      Post.countDocuments({ author: userId }),
      Post.find({ author: userId }).populate("author", "name email avatar role").sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.findById(userId).select("bookmarks"),
    ]);

    const bookmarkSet = new Set(user.bookmarks?.map((id) => id.toString()) || []);
    const updatedPosts = posts.map((p) => ({
      ...p.toObject(),
      isBookmarked: bookmarkSet.has(p._id.toString()),
    }));

    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
      count: updatedPosts.length,
      posts: updatedPosts,
    });
  } catch (error) {
    console.error("My Posts Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch your posts." });
  }
};

const likeUnlikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });

    const alreadyLiked = post.likes.some((id) => id.toString() === req.user._id.toString());

    if (alreadyLiked) {
      post.likes.pull(req.user._id);
    } else {
      post.likes.addToSet(req.user._id);
    }

    await post.save();

    return res.status(200).json({
      success: true,
      liked: !alreadyLiked,
      totalLikes: post.likes.length,
      message: !alreadyLiked ? "Post liked successfully." : "Post unliked successfully.",
    });
  } catch (error) {
    console.error("Like Error:", error);
    return res.status(500).json({ success: false, message: "Failed to update like." });
  }
};

const bookmarkPost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const postId = req.params.id;

    // Verify post exists
    const postExists = await Post.exists({ _id: postId });
    if (!postExists) return res.status(404).json({ success: false, message: "Post not found." });

    const alreadyBookmarked = user.bookmarks?.some((id) => id.toString() === postId);

    if (alreadyBookmarked) {
      user.bookmarks.pull(postId);
    } else {
      user.bookmarks.addToSet(postId);
    }

    await user.save();

    return res.status(200).json({
      success: true,
      isBookmarked: !alreadyBookmarked,
      totalBookmarks: user.bookmarks.length,
      message: !alreadyBookmarked ? "Post bookmarked successfully." : "Bookmark removed successfully.",
    });
  } catch (error) {
    console.error("Bookmark Error:", error);
    return res.status(500).json({ success: false, message: "Failed to update bookmark." });
  }
};

// FIXED: Using Aggregation for proper server-side pagination
const getBookmarkedPosts = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
    const userId = req.user._id;

    const aggregation = await User.aggregate([
      { $match: { _id: userId } },
      { $project: { bookmarks: 1 } },
      { $unwind: "$bookmarks" },
      { $sort: { bookmarks: -1 } }, // Adjust sort as needed
      { $facet: {
          metadata: [{ $count: "total" }],
          posts: [
            { $skip: skip },
            { $limit: limit },
            {
              $lookup: {
                from: "posts",
                localField: "bookmarks",
                foreignField: "_id",
                as: "postData",
              },
            },
            { $unwind: "$postData" },
            {
              $lookup: {
                from: "users",
                localField: "postData.author",
                foreignField: "_id",
                as: "postData.author",
              },
            },
            { $unwind: { path: "$postData.author", preserveNullAndEmptyArrays: true } },
            {
              $addFields: {
                "postData.isBookmarked": true,
                "postData.author": {
                  name: "$postData.author.name",
                  email: "$postData.author.email",
                  avatar: "$postData.author.avatar",
                  role: "$postData.author.role",
                },
              },
            },
            { $replaceRoot: { newRoot: "$postData" } },
          ],
        },
      },
    ]);

    const totalPosts = aggregation[0]?.metadata[0]?.total || 0;
    const posts = aggregation[0]?.posts || [];

    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
      count: posts.length,
      posts,
    });
  } catch (error) {
    console.error("Bookmarks Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch bookmarks." });
  }
};

const searchPosts = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
    const keyword = escapeRegex(req.query.q?.trim());

    if (!keyword) return res.status(400).json({ success: false, message: "Search keyword is required." });

    const filter = {
      isPublished: true,
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { content: { $regex: keyword, $options: "i" } },
        { excerpt: { $regex: keyword, $options: "i" } },
        { category: { $regex: keyword, $options: "i" } },
        { tags: { $regex: keyword, $options: "i" } },
      ],
    };

    const [totalPosts, posts] = await Promise.all([
      Post.countDocuments(filter),
      Post.find(filter).populate("author", "name email avatar role").sort({ createdAt: -1 }).skip(skip).limit(limit),
    ]);

    return res.status(200).json({
      success: true,
      keyword: req.query.q.trim(),
      currentPage: page,
      totalPages: Math.ceil(totalPosts / limit),
      totalPosts,
      count: posts.length,
      posts,
    });
  } catch (error) {
    console.error("Search Posts Error:", error);
    return res.status(500).json({ success: false, message: "Failed to search posts." });
  }
};

const getPostsByCategory = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
    const category = req.params.category.trim();
    const filter = { category, isPublished: true };

    const [totalPosts, posts] = await Promise.all([
      Post.countDocuments(filter),
      Post.find(filter).populate("author", "name email avatar role").sort({ createdAt: -1 }).skip(skip).limit(limit),
    ]);

    return res.status(200).json({ success: true, category, currentPage: page, totalPages: Math.ceil(totalPosts / limit), totalPosts, count: posts.length, posts });
  } catch (error) {
    console.error("Category Posts Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch category posts." });
  }
};

const getPostsByTag = async (req, res) => {
  try {
    const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
    const tag = req.params.tag.trim().toLowerCase();
    const filter = { isPublished: true, tags: tag };

    const [totalPosts, posts] = await Promise.all([
      Post.countDocuments(filter),
      Post.find(filter).populate("author", "name email avatar role").sort({ createdAt: -1 }).skip(skip).limit(limit),
    ]);

    return res.status(200).json({ success: true, tag, currentPage: page, totalPages: Math.ceil(totalPosts / limit), totalPosts, count: posts.length, posts });
  } catch (error) {
    console.error("Tag Posts Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch tag posts." });
  }
};

const getTrendingPosts = async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const posts = await Post.find({ isPublished: true })
      .populate("author", "name email avatar role")
      .sort({ views: -1, likes: -1, createdAt: -1 })
      .limit(limit);

    return res.status(200).json({ success: true, count: posts.length, posts });
  } catch (error) {
    console.error("Trending Posts Error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch trending posts." });
  }
};

const incrementPostViews = async (req, res) => {
  try {
    const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true });
    if (!post) return res.status(404).json({ success: false, message: "Post not found." });
    return res.status(200).json({ success: true, views: post.views });
  } catch (error) {
    console.error("Increment Views Error:", error);
    return res.status(500).json({ success: false, message: "Failed to increment post views." });
  }
};

module.exports = {
  createPost,
  getAllPosts,
  getSinglePost,
  updatePost,
  deletePost,
  getMyPosts,
  likeUnlikePost,
  bookmarkPost,
  getBookmarkedPosts,
  searchPosts,
  getPostsByCategory,
  getPostsByTag,
  getTrendingPosts,
  incrementPostViews,
};