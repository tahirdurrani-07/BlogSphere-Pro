import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaEye,
  FaHeart,
  FaComments,
  FaBookmark,
} from "react-icons/fa";

import {
  getBookmarkedPosts,
  bookmarkPost,
} from "../services/postService";

import "../styles/MyPosts.css";

const Bookmarks = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // Fetch Bookmarks
  // ==========================================

  const fetchBookmarks = async () => {
    try {
      setLoading(true);

      const data = await getBookmarkedPosts();

      setPosts(data.posts || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, []);

  // ==========================================
  // Remove Bookmark
  // ==========================================

  const handleRemoveBookmark = async (postId) => {
    try {
      await bookmarkPost(postId);

      setPosts((prev) =>
        prev.filter(
          (post) => post._id !== postId
        )
      );
    } catch (error) {
      console.error(error);
      alert("Failed to remove bookmark.");
    }
  };

  if (loading) {
    return (
      <div className="myposts-container">
        <h2>Loading Bookmarked Posts...</h2>
      </div>
    );
  }

  return (
    <div className="myposts-container">

      <div className="myposts-header">

        <div>

          <h1>My Bookmarked Posts</h1>

          <p>
            Manage all of your bookmarked blogs.
          </p>

        </div>

      </div>

      {posts.length === 0 ? (
        <div className="myposts-empty">

          <h2>No Bookmarked Posts</h2>

          <p>
            Bookmark your favourite blogs to see
            them here.
          </p>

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
                  className="bookmark-btn bookmarked"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveBookmark(post._id);
                  }}
                  title="Remove Bookmark"
                >
                  <FaBookmark />
                </button>
              </div>

              <div className="mypost-content"><span className="mypost-category">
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

                </div>

                <div className="mypost-actions">

                  <button
                    className="edit-btn"
                    onClick={() =>
                      navigate(`/posts/${post._id}`)
                    }
                    title="Read Post"
                  >
                    Read More
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() =>
                      handleRemoveBookmark(post._id)
                    }
                    title="Remove Bookmark"
                  >
                    <FaBookmark />
                  </button>

                </div>

              </div>

            </article>

          ))}</div>

      )}

    </div>
  );
};

export default Bookmarks;