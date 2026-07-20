const User = require("../models/User");
const cloudinary = require("../config/cloudinary");
const { sanitizeString, isStrongPassword } = require("../utils/sanitize");
const { getProfileData, getDashboardData } = require("../services/profileService");

// ==========================================
// Helper: Safe URL Validator
// ==========================================
const isValidUrl = (url) => {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    // Only allow http/https protocols to prevent javascript: XSS
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
};

// ==========================================
// Helper: Upload Avatar Safely
// ==========================================
const uploadAvatar = async (file, oldAvatarUrl) => {
  try {
    const base64 = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;
    const result = await cloudinary.uploader.upload(base64, {
      folder: "blogsphere/profile-pictures",
      resource_type: "image",
    });

    // Delete old avatar only after successful upload
    if (oldAvatarUrl) {
      try {
        const publicId = oldAvatarUrl.split("/upload/")[1]?.replace(/^v\d+\//, "").replace(/\.[^.]+$/, "");
        if (publicId) await cloudinary.uploader.destroy(publicId);
      } catch (e) {
        console.error("Old avatar cleanup failed:", e.message);
      }
    }

    return result.secure_url;
  } catch (error) {
    throw new Error("Avatar upload failed");
  }
};

// ==========================================
// @desc    Get Logged-in User Profile
// @route   GET /api/users/profile
// @access  Private
// ==========================================
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const { stats, recentPosts } = await getProfileData(user._id);

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        role: user.role,
        website: user.website,
        github: user.github,
        linkedin: user.linkedin,
        twitter: user.twitter,
        totalBookmarks: user.bookmarks?.length || 0,
        lastLogin: user.lastLogin,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      stats,
      recentPosts,
    });
  } catch (error) {
    console.error("Get Profile Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Update User Profile
// @route   PUT /api/users/profile
// @access  Private
// ==========================================
const updateProfile = async (req, res) => {
  try {
    const { name, bio, website, github, linkedin, twitter } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Sanitize text fields
    if (name !== undefined) user.name = sanitizeString(name);
    if (bio !== undefined) user.bio = sanitizeString(bio);

    // Validate & sanitize URLs separately
    if (website !== undefined) user.website = isValidUrl(website) ? sanitizeString(website) : "";
    if (github !== undefined) user.github = isValidUrl(github) ? sanitizeString(github) : "";
    if (linkedin !== undefined) user.linkedin = isValidUrl(linkedin) ? sanitizeString(linkedin) : "";
    if (twitter !== undefined) user.twitter = isValidUrl(twitter) ? sanitizeString(twitter) : "";

    // Handle avatar upload
    if (req.file) {
      try {
        user.avatar = await uploadAvatar(req.file, user.avatar);
      } catch (err) {
        return res.status(400).json({ success: false, message: err.message });
      }
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        role: user.role,
        website: user.website,
        github: user.github,
        linkedin: user.linkedin,
        twitter: user.twitter,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("Update Profile Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Change Password
// @route   PUT /api/users/change-password
// @access  Private
// ==========================================
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
    }

    if (!isStrongPassword(newPassword)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters with uppercase, lowercase, and number.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect." });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must differ from current password.",
      });
    }

    user.password = newPassword;
    await user.save();

    // NOTE: In production, you should also invalidate old JWT tokens
    // or issue a new token here for seamless UX
    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Change Password Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Get User Bookmarks (Paginated)
// @route   GET /api/users/bookmarks
// @access  Private
// ==========================================
const getBookmarks = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);
    const skip = (page - 1) * limit;

    const userId = req.user._id;

    // Use aggregation for server-side pagination instead of loading all bookmarks
    const result = await User.aggregate([
      { $match: { _id: userId } },
      { $project: { bookmarks: 1 } },
      { $unwind: "$bookmarks" },
      { $sort: { bookmarks: -1 } },
      {
        $facet: {
          metadata: [{ $count: "total" }],
          data: [
            { $skip: skip },
            { $limit: limit },
            {
              $lookup: {
                from: "posts",
                localField: "bookmarks",
                foreignField: "_id",
                as: "post",
              },
            },
            { $unwind: { path: "$post", preserveNullAndEmptyArrays: false } },
            {
              $lookup: {
                from: "users",
                localField: "post.author",
                foreignField: "_id",
                as: "post.author",
              },
            },
            { $unwind: { path: "$post.author", preserveNullAndEmptyArrays: true } },
            {
              $addFields: {
                "post.author": {
                  _id: "$post.author._id",
                  name: "$post.author.name",
                  email: "$post.author.email",
                  avatar: "$post.author.avatar",
                },
              },
            },
            { $replaceRoot: { newRoot: "$post" } },
          ],
        },
      },
    ]);

    const total = result[0]?.metadata[0]?.total || 0;
    const bookmarks = result[0]?.data || [];

    return res.status(200).json({
      success: true,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      total,
      count: bookmarks.length,
      bookmarks,
    });
  } catch (error) {
    console.error("Get Bookmarks Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

// ==========================================
// @desc    Get Dashboard Stats
// @route   GET /api/users/dashboard
// @access  Private (Author Only)
// ==========================================
const getDashboardStats = async (req, res) => {
  try {
    // RBAC Check: Only authors should access dashboard
    if (req.user.role !== "author") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Authors only.",
      });
    }

    const dashboardData = await getDashboardData(req.user._id);

    return res.status(200).json({
      success: true,
      stats: dashboardData.stats,
      latestPosts: dashboardData.latestPosts,
      topViewedPosts: dashboardData.topViewedPosts,
      topLikedPosts: dashboardData.topLikedPosts,
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return res.status(500).json({ success: false, message: "Server Error." });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  getBookmarks,
  getDashboardStats,
};