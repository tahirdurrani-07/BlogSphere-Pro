import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import {
  FaEye,
  FaHeart,
  FaRegHeart,
  FaComments,
  FaUserCircle,
  FaFolder,
  FaCalendarAlt,
} from "react-icons/fa";

import API from "../services/api";

import {
  getSinglePost,
  likeUnlikePost,
} from "../services/postService";

import CommentSection from "../components/post/CommentSection";

import "../styles/SinglePost.css";

const SinglePost = () => {
  const { id } = useParams();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isLiked, setIsLiked] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);

      const response = await getSinglePost(id);

      const postData = response.post;

      setPost(postData);
      setComments(postData.comments || []);

      const user = JSON.parse(
        localStorage.getItem("user")
      );

      if (
        user &&
        postData.likes &&
        Array.isArray(postData.likes)
      ) {
        const userId = user._id || user.id;

        setIsLiked(
          postData.likes.some((like) => {
            if (typeof like === "string") {
              return like === userId;
            }

            return (
              like?._id === userId ||
              like?.toString?.() === userId
            );
          })
        );
      } else {
        setIsLiked(false);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load post.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const addView = async () => {
      try {
        await API.put(`/posts/${id}/view`);
      } catch (err) {
        console.error(err);
      }
    };

    addView();
  }, [id]);

  const handleLike = async () => {
    if (likeLoading) return;

    try {
      setLikeLoading(true);

      await likeUnlikePost(id);

      await fetchPost();
      } catch (err) {
      console.error(err);
      alert("Failed to update like.");
    } finally {
      setLikeLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="single-post-container">
        <h2>Loading...</h2>
      </div>
    );
  }

  if (error) {
    return (
      <div className="single-post-container">
        <h2>{error}</h2>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="single-post-container">
        <h2>Post not found.</h2>
      </div>
    );
  }

  return (
    <div className="single-post-container">

      <img
        src={
          post.coverImage
            ? post.coverImage
            : "https://via.placeholder.com/900x400?text=No+Image"
        }
        alt={post.title}
        className="single-post-image"
        loading="lazy"
        onError={(e) => {
          e.target.src =
            "https://via.placeholder.com/900x400?text=No+Image";
        }}
      />

      <div className="single-post-content">

        <span className="single-category">
          <FaFolder />
          <span>{post.category}</span>
        </span>

        <h1>{post.title}</h1>

        <div className="single-author">

          {post.author?.avatar ? (
            <img
              src={post.author.avatar}
              alt={post.author?.name}
              className="author-avatar"
              loading="lazy"
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          ) : (
            <FaUserCircle className="author-avatar-icon" />
          )}

          <div className="author-info">

            <span className="author-name">
              {post.author?.name || "Unknown Author"}
            </span>

            <span className="post-date">
              <FaCalendarAlt />
              {new Date(post.createdAt).toLocaleDateString()}
            </span>

          </div>

        </div>

        <p className="single-text">
          {post.content}
        </p>

        <div className="single-stats">

          <span>
            <FaEye />
            <span>{post.views}</span>
          </span>

          <button
            type="button"
            className={`like-button ${
              isLiked ? "liked" : ""
            }`}
            onClick={handleLike}
            disabled={likeLoading}
          >
            {isLiked ? <FaHeart /> : <FaRegHeart />}
            <span>{post.likes?.length || 0}</span>
          </button><span>
            <FaComments />
            <span>{comments.length}</span>
          </span>

        </div>

        <CommentSection
          postId={id}
          comments={comments}
          setComments={(updatedComments) => {
            setComments(updatedComments);

            setPost((prev) => ({
              ...prev,
              comments: updatedComments,
            }));

            fetchPost();
          }}
        />

      </div>
    </div>
  );
};

export default SinglePost;