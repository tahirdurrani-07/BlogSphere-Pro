import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaEye,
  FaHeart,
  FaComments,
  FaEdit,
  FaTrash,
  FaPlus,
  FaBookmark,
} from "react-icons/fa";

import {
  getMyPosts,
  deletePost,
  bookmarkPost,
} from "../services/postService";

import "../styles/MyPosts.css";

const MyPosts = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================
  // Fetch My Posts
  // ==========================
  const fetchMyPosts = async () => {
    try {
      setLoading(true);

      const data = await getMyPosts();

      setPosts(data.posts || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Failed to load your posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  // ==========================
  // Delete Post
  // ==========================
  const handleDelete = async (postId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this post?"
      )
    ) {
      return;
    }

    try {
      await deletePost(postId);

      setPosts((prev) =>
        prev.filter(
          (post) => post._id !== postId
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to delete post.");
    }
  };

  // ==========================
  // Bookmark
  // ==========================
  const handleBookmark = async (postId) => {
    try {
      await bookmarkPost(postId);

      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId
            ? {
                ...post,
                isBookmarked: !post.isBookmarked,
              }
            : post
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to update bookmark.");
    }
  };

  if (loading) {
    return (
      <div className="myposts-container">
        <h2>Loading your posts...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="myposts-container">
        <h2>{error}</h2>
      </div>
    );
  }

  return (
    <div className="myposts-container">

      <div className="myposts-header">

        <div>
          <h1>My Posts</h1>
          <p>Manage all your published blogs.</p>
        </div>

        <button
          className="create-post-btn"
          onClick={() => navigate("/create-post")}
        >
          <FaPlus />
          Create Post
        </button>

      </div>{posts.length === 0 ? (

        <div className="myposts-empty">

          <h2>No Posts Found</h2>

          <p>
            You haven't published any posts yet.
          </p>

          <button
            className="create-post-btn"
            onClick={() => navigate("/create-post")}
          >
            <FaPlus />
            Create Your First Post
          </button>

        </div>

      ) : (

        <div className="myposts-grid">

          {posts.map((post) => (

            <article
              className="mypost-card"
              key={post._id}
            >

              <div
                className="mypost-image-wrapper"
                onClick={() =>
                  navigate(`/posts/${post._id}`)
                }
              >
                <img
                  className="mypost-image"
                  src={
                    post.coverImage
                      ? post.coverImage
                      : "https://via.placeholder.com/800x450?text=No+Image"
                  }
                  alt={post.title}
                />

                <button
                  className={`bookmark-btn ${
                    post.isBookmarked
                      ? "bookmarked"
                      : ""
                  }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBookmark(post._id);
                  }}
                  title={
                    post.isBookmarked
                      ? "Remove Bookmark"
                      : "Bookmark"
                  }
                >
                  <FaBookmark />
                </button>
              </div>

              <div className="mypost-content">

                <span className="mypost-category">
                  {post.category || "General"}
                </span>

                <h3
                  className="post-title"
                  onClick={() =>
                    navigate(`/posts/${post._id}`)
                  }
                >
                  {post.title}
                </h3>

                <p className="post-description">
                  {post.content?.length > 90
                    ? `${post.content.substring(0, 90)}...`
                    : post.content}
                </p>

                <div className="mypost-stats">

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

                </div><div className="mypost-actions">

                  <button
                    className="edit-btn"
                    onClick={() =>
                      navigate(`/edit-post/${post._id}`)
                    }
                    title="Edit Post"
                  >
                    <FaEdit />
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleDelete(post._id)
                    }
                    title="Delete Post"
                  >
                    <FaTrash />
                  </button>

                </div>

              </div>

            </article>

          ))}

        </div>

      )}</div>
  );
};

export default MyPosts;