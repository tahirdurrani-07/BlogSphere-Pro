import axios from "axios";

const API_URL = "http://localhost:5000/api/posts";

// ==========================================
// Get Token
// ==========================================
const getToken = () => {
  return (
    localStorage.getItem("token") ||
    sessionStorage.getItem("token")
  );
};

// ==========================================
// Auth Config
// ==========================================
const authConfig = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

// ==========================================
// Multipart Config
// ==========================================
const multipartConfig = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
    "Content-Type": "multipart/form-data",
  },
});

// ==========================================
// Get All Posts
// ==========================================
export const getAllPosts = async () => {
  const response = await axios.get(API_URL);

  return response.data;
};

// ==========================================
// Get Single Post
// ==========================================
export const getSinglePost = async (id) => {
  const response = await axios.get(
    `${API_URL}/${id}`
  );

  return response.data;
};

// ==========================================
// Create Post
// ==========================================
export const createPost = async (
  formData
) => {
  const response = await axios.post(
    API_URL,
    formData,
    multipartConfig()
  );

  return response.data;
};

// ==========================================
// Update Post
// ==========================================
export const updatePost = async (
  id,
  formData
) => {
  const response = await axios.put(
    `${API_URL}/${id}`,
    formData,
    multipartConfig()
  );

  return response.data;
};

// ==========================================
// Delete Post
// ==========================================
export const deletePost = async (
  id
) => {
  const response = await axios.delete(
    `${API_URL}/${id}`,
    authConfig()
  );

  return response.data;
};

// ==========================================
// Get My Posts
// ==========================================
export const getMyPosts = async () => {
  const response = await axios.get(
    `${API_URL}/my-posts`,
    authConfig()
  );

  return response.data;
};

// ==========================================
// Like / Unlike Post
// ==========================================
export const likeUnlikePost = async (
  id
) => {
  const response = await axios.put(
    `${API_URL}/${id}/like`,
    {},
    authConfig()
  );

  return response.data;
};
// ==========================================
// Bookmark / Remove Bookmark
// ==========================================
export const bookmarkPost = async (
  id
) => {
  const response = await axios.put(
    `${API_URL}/${id}/bookmark`,
    {},
    authConfig()
  );

  return response.data;
};

// ==========================================
// Get Bookmarked Posts
// ==========================================
export const getBookmarkedPosts = async () => {
  const response = await axios.get(
    `${API_URL}/bookmarks`,
    authConfig()
  );

  return response.data;
};

// ==========================================
// Add Comment
// ==========================================
export const addComment = async (
  postId,
  comment
) => {
  const response = await axios.post(
    `${API_URL}/${postId}/comment`,
    { comment },
    authConfig()
  );

  return response.data;
};

// ==========================================
// Update Comment
// ==========================================
export const updateComment = async (
  postId,
  commentId,
  comment
) => {
  const response = await axios.put(
    `${API_URL}/${postId}/comment/${commentId}`,
    { comment },
    authConfig()
  );

  return response.data;
};

// ==========================================
// Delete Comment
// ==========================================
export const deleteComment = async (
  postId,
  commentId
) => {
  const response = await axios.delete(
    `${API_URL}/${postId}/comment/${commentId}`,
    authConfig()
  );

  return response.data;
};

// ==========================================
// Search Posts
// ==========================================
export const searchPosts = async (
  keyword
) => {
  const response = await axios.get(
    `${API_URL}/search?keyword=${encodeURIComponent(
      keyword
    )}`
  );

  return response.data;
};

// ==========================================
// Get Posts By Category
// ==========================================
export const getPostsByCategory = async (
  category
) => {
  const response = await axios.get(
    `${API_URL}/category/${category}`
  );

  return response.data;
};
// ==========================================
// Increment Post Views
// ==========================================
export const incrementPostViews = async (
  id
) => {
  const response = await axios.put(
    `${API_URL}/${id}/view`
  );

  return response.data;
};

// ==========================================
// Get Trending Posts
// ==========================================
export const getTrendingPosts = async () => {
  const response = await axios.get(
    `${API_URL}/trending`
  );

  return response.data;
};

// ==========================================
// Get Posts By Tag
// ==========================================
export const getPostsByTag = async (
  tag
) => {
  const response = await axios.get(
    `${API_URL}/tag/${tag}`
  );

  return response.data;
};