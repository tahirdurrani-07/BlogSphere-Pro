import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getSinglePost,
  updatePost,
} from "../services/postService";

import "../styles/EditPost.css";

const EditPost = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchPost();
  }, []);

  const fetchPost = async () => {
    try {
      const response = await getSinglePost(id);

      const post = response.post;

      setTitle(post.title || "");
      setContent(post.content || "");
      setCategory(post.category || "");

      setTags(
        Array.isArray(post.tags)
          ? post.tags.join(", ")
          : ""
      );

      setPreview(post.coverImage || "");
    } catch (error) {
      console.log(error);
      alert("Failed to load post.");
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
    }
  };const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setUpdating(true);

      const formData = new FormData();

      formData.append("title", title);
      formData.append("content", content);
      formData.append("category", category);

      // Convert comma-separated tags into array-like format
      const tagArray = tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag !== "");

      tagArray.forEach((tag) => {
        formData.append("tags[]", tag);
      });

      if (image) {
        formData.append("image", image);
      }

      const response = await updatePost(id, formData);

      alert(
        response.message || "Post updated successfully."
      );

      navigate("/my-posts");
    } catch (err) {
      console.log(err.response?.data);

      alert(
        err.response?.data?.message ||
          JSON.stringify(err.response?.data) ||
          "Failed to update post."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-post-container">
        <h2>Loading...</h2>
      </div>
    );
  }return (
    <div className="edit-post-container">
      <div className="edit-post-card">

        <h2>Edit Post</h2>

        <form onSubmit={handleSubmit}>

          <input
            type="text"
            placeholder="Post Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <textarea
            placeholder="Write your post..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows="8"
            required
          />

          <input
            type="text"
            placeholder="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Tags (comma separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />

          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="edit-preview-image"
            />
          )}

          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />

          <button
            type="submit"
            disabled={updating}
          >
            {updating ? "Updating..." : "Update Post"}
          </button>

        </form>

      </div>
    </div>
  );
};

export default EditPost;