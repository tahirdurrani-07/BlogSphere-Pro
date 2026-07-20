import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaPenNib,
  FaTags,
  FaList,
  FaImage,
  FaSave,
} from "react-icons/fa";

import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

import { createPost } from "../services/postService";
import "../styles/CreatePost.css";

const CreatePost = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    tags: "",
    content: "",
  });

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim() || !formData.content.trim()) {
      setError("Title and Content are required.");
      return;
    }

    try {
      setLoading(true);

      const postData = new FormData();

      postData.append("title", formData.title);
      postData.append("category", formData.category);
      postData.append("content", formData.content);

      formData.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
        .forEach((tag) => {
          postData.append("tags", tag);
        });

      // ✅ Fixed field name
      if (selectedImage) {
        postData.append("coverImage", selectedImage);
      }

      const response = await createPost(postData);

      if (response.success) {
        setSuccess("Post published successfully!");

        setFormData({
          title: "",
          category: "",
          tags: "",
          content: "",
        });

        setSelectedImage(null);
        setPreviewImage("");

        setTimeout(() => {
          navigate("/dashboard", { replace: true });
        }, 1200);
      }

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
        "Failed to publish post."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-post-container">
      <div className="create-post-card">

        <h1>Create New Post</h1>
        <p>Write and publish your next blog.</p>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {success && (
          <p className="success-message">{success}</p>
        )}

        <form onSubmit={handleSubmit}>

          <Input
            type="text"
            name="title"
            placeholder="Enter post title"
            value={formData.title}
            onChange={handleChange}
            icon={<FaPenNib />}
          />

          <div className="form-group">
            <label>
              <FaList /> Category
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select Category</option>
              <option value="Technology">Technology</option>
              <option value="Programming">Programming</option>
              <option value="Education">Education</option>
              <option value="Sports">Sports</option>
            </select>
          </div>

          <Input
            type="text"
            name="tags"
            placeholder="React, Node.js, MongoDB"
            value={formData.tags}
            onChange={handleChange}
            icon={<FaTags />}
          />

          <div className="form-group">
            <label>
              <FaImage /> Cover Image
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />

            {previewImage && (
              <div className="image-preview">
                <img
                  src={previewImage}
                  alt="Cover Preview"
                  className="cover-preview"
                />
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Content</label>

            <textarea
              name="content"
              rows="8"
              placeholder="Write your blog here..."
              value={formData.content}
              onChange={handleChange}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={loading}
          >
            <FaSave />
            {loading ? " Publishing..." : " Publish Post"}
          </Button>

        </form>

      </div>
    </div>
  );
};

export default CreatePost;