import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FaEye,
  FaHeart,
  FaComments,
  FaUserCircle,
} from "react-icons/fa";

import { getAllPosts } from "../services/postService";

import "../styles/Posts.css";

const Posts = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await getAllPosts();
        setPosts(data.posts);
      } catch (err) {
        console.error(err);
        setError("Failed to load posts.");
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="posts-container">
        <h2>Loading Posts...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="posts-container">
        <h2>{error}</h2>
      </div>
    );
  }

  return (
    <div className="posts-container">
      <h1 className="posts-title">Latest Blog Posts</h1>

      {posts.length === 0 ? (
        <div className="no-posts">
          <h2>No posts available.</h2>
        </div>
      ) : (
        <div className="posts-grid">
          {posts.map((post) => (
            <div
              className="post-card"
              key={post._id}
              onClick={() => navigate(`/posts/${post._id}`)}
              style={{ cursor: "pointer" }}
            >
              <img
                src={
                  post.coverImage
                    ? post.coverImage
                    : "https://via.placeholder.com/600x300?text=No+Image"
                }
                alt={post.title}
                className="post-image"
                loading="lazy"
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/600x300?text=No+Image";
                }}
              />

              <div className="post-content">
                <span className="post-category">
                  {post.category}
                </span>

                <h2 className="post-title">
                  {post.title}
                </h2>

                <p className="post-text">
                  {post.content.length > 150
                    ? post.content.substring(0, 150) + "..."
                    : post.content}
                </p>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    marginBottom: "15px",
                    color: "#555",
                  }}
                >
                  <FaUserCircle />
                  <span>
                    {post.author?.name || "Unknown Author"}
                  </span>
                </div>

                <div className="post-footer">
                  <span>
                    <FaEye /> {post.views}
                  </span>

                  <span>
                    <FaHeart /> {post.likes.length}
                  </span>

                  <span>
                    <FaComments /> {post.comments.length}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Posts;