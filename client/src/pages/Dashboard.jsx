import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaPlusCircle,
  FaFileAlt,
  FaEye,
  FaHeart,
  FaComments,
  FaBookmark,
  FaUser,
} from "react-icons/fa";

import { useAuth } from "../context/AuthContext";
import { getMyPosts } from "../services/postService";

import "../styles/Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();

  const { user } = useAuth();

  const [loading, setLoading] = useState(true);

  const [posts, setPosts] = useState([]);

  const [stats, setStats] = useState({
    totalPosts: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
  });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await getMyPosts();

      const myPosts = data.posts || [];

      setPosts(myPosts);

      let totalViews = 0;
      let totalLikes = 0;
      let totalComments = 0;

      myPosts.forEach((post) => {
        totalViews += post.views || 0;
        totalLikes += post.likes?.length || 0;
        totalComments += post.comments?.length || 0;
      });

      setStats({
        totalPosts: myPosts.length,
        totalViews,
        totalLikes,
        totalComments,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <h2>Loading Dashboard...</h2>
      </div>
    );
  }

  return (
    <div className="dashboard-container">

      {/* ===============================
            HERO SECTION
      ================================ */}

      <div className="dashboard-header">

        <div className="dashboard-header-left">

          <h1>
            Welcome Back,
            <br />
            {user?.name?.trim() || "User"} 👋
          </h1>

          <p>
            Here's a complete overview of your blogging journey.
          </p>

        </div>

        <button
          className="create-btn"
          onClick={() => navigate("/create-post")}
        >
          <FaPlusCircle />
          Create New Post
        </button>

      </div>

      {/* ===============================
            STATISTICS
      ================================ */}

      <div className="stats-grid"><div className="stat-card">

          <FaFileAlt className="stat-icon blue" />

          <h2>{stats.totalPosts}</h2>

          <p>My Posts</p>

        </div>

        <div className="stat-card">

          <FaEye className="stat-icon green" />

          <h2>{stats.totalViews}</h2>

          <p>Total Views</p>

        </div>

        <div className="stat-card">

          <FaHeart className="stat-icon red" />

          <h2>{stats.totalLikes}</h2>

          <p>Total Likes</p>

        </div>

        <div className="stat-card">

          <FaComments className="stat-icon purple" />

          <h2>{stats.totalComments}</h2>

          <p>Total Comments</p>

        </div>

      </div>

      {/* ===============================
            QUICK ACTIONS
      ================================ */}

      <div className="quick-actions">

        <button
          onClick={() => navigate("/create-post")}
        >
          <FaPlusCircle />
          Create Post
        </button>

        <button
          onClick={() => navigate("/my-posts")}
        >
          <FaFileAlt />
          My Posts
        </button>

        <button
          onClick={() => navigate("/bookmarks")}
        >
          <FaBookmark />
          Bookmarks
        </button>

        <button
          onClick={() => navigate("/profile")}
        >
          <FaUser />
          Profile
        </button>

      </div>

      {/* ===============================
            LATEST POSTS
      ================================ */}

      <div className="dashboard-section">

        <h2>My Latest Posts</h2>

        {posts.length === 0 ? (

          <div className="empty-posts">

            <h3>No Posts Yet 📭</h3>

            <p>
              You haven't created any posts yet.
              Start your blogging journey by creating your first post.
            </p>

            <button
              className="create-btn"
              onClick={() => navigate("/create-post")}
            >
              <FaPlusCircle />
              Create Your First Post
            </button>

          </div>

        ) : (

          <div className="latest-posts">

            {posts
              .slice(0, 5)
              .map((post) => (<div
                  key={post._id}
                  className="dashboard-post-card"
                  onClick={() =>
                    navigate(`/posts/${post._id}`)
                  }
                >

                  <h3>{post.title}</h3>

                  <p>
                    {post.content?.length > 120
                      ? post.content.substring(0, 120) + "..."
                      : post.content}
                  </p>

                  <div className="post-stats">

                    <span>
                      <FaEye />
                      {post.views || 0}
                    </span>

                    <span>
                      <FaHeart />
                      {post.likes?.length || 0}
                    </span>

                    <span>
                      <FaComments />
                      {post.comments?.length || 0}
                    </span>

                  </div>

                </div>

              ))}

          </div>

        )}

      </div>

      {/* ===============================
            FOOTER
      ================================ */}

      <div className="dashboard-footer">

        <h3>BlogSphere Pro</h3>

        <p>
          Your personal blogging dashboard.
          Track your posts, views, likes and comments from one place.
        </p>

      </div>

    </div>
  );
};

export default Dashboard;