const Post = require("../models/Post");

// ==========================================
// Get User Profile Data
// ==========================================
const getProfileData = async (userId) => {
  const posts = await Post.find({
    author: userId,
  })
    .select(
      "title slug coverImage status views likes comments createdAt"
    )
    .sort({
      createdAt: -1,
    });

  const stats = posts.reduce(
    (acc, post) => {
      acc.totalPosts += 1;
      acc.totalViews += post.views || 0;
      acc.totalLikes += post.likes?.length || 0;
      acc.totalComments += post.comments?.length || 0;

      return acc;
    },
    {
      totalPosts: 0,
      totalViews: 0,
      totalLikes: 0,
      totalComments: 0,
    }
  );

  return {
    stats,
    recentPosts: posts.slice(0, 5),
    posts,
  };
};

// ==========================================
// Dashboard Data
// ==========================================
const getDashboardData = async (userId) => {
  const { stats, posts } = await getProfileData(
    userId
  );

  const latestPosts = posts.slice(0, 5);

  const topViewedPosts = [...posts]
    .sort(
      (a, b) => (b.views || 0) - (a.views || 0)
    )
    .slice(0, 5);

  const topLikedPosts = [...posts]
    .sort(
      (a, b) =>
        (b.likes?.length || 0) -
        (a.likes?.length || 0)
    )
    .slice(0, 5);

  return {
    stats,
    latestPosts,
    topViewedPosts,
    topLikedPosts,
  };
};

// ==========================================
// Export
// ==========================================
module.exports = {
  getProfileData,
  getDashboardData,
};