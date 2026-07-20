import API from "./api";

// =============================
// Login User
// =============================
export const loginUser = async (userData) => {
  const response = await API.post("/auth/login", {
    email: userData.email,
    password: userData.password,
  });

  return response.data;
};

// =============================
// Register User
// =============================
export const registerUser = async (userData) => {
  const response = await API.post("/auth/register", {
    name: userData.name,
    email: userData.email,
    password: userData.password,
    role: "author",
  });

  return response.data;
};

// =============================
// Logout User
// =============================
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

// =============================
// Get My Profile
// =============================
export const getProfile = async () => {
  const response = await API.get("/users/profile");
  return response.data;
};

// =============================
// Update My Profile
// =============================
export const updateProfile = async (profileData) => {
  const response = await API.put(
    "/users/profile",
    profileData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

// =============================
// Change Password
// =============================
export const changePassword = async (passwordData) => {
  const response = await API.put(
    "/users/change-password",
    passwordData
  );

  return response.data;
};