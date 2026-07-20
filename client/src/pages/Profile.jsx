import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Calendar,
  Edit,
  Save,
  X,
  BookOpen,
  Heart,
  MessageCircle,
  Eye,
  Camera,
  Lock,
  KeyRound,
  EyeOff,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  getProfile,
  updateProfile,
  changePassword,
} from "../services/authService";

import { getMyPosts } from "../services/postService";

import "../styles/Profile.css";

const Profile = () => {
  const [profile, setProfile] = useState(null);

  const [stats, setStats] = useState({
    totalPosts: 0,
    totalLikes: 0,
    totalComments: 0,
    totalViews: 0,
  });

  const [posts, setPosts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);

  const [passwordLoading, setPasswordLoading] =
    useState(false);

  const [selectedImage, setSelectedImage] =
    useState(null);

  const [previewImage, setPreviewImage] =
    useState("");

  // ==========================================
  // Password Visibility
  // ==========================================

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    avatar: "",
  });

  const [passwordData, setPasswordData] =
    useState({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

  // ==========================================
  // Password Strength
  // ==========================================

  const getPasswordStrength = (password) => {
    if (!password) {
      return {
        text: "",
        width: "0%",
        color: "#e5e7eb",
      };
    }

    if (password.length < 6) {
      return {
        text: "Weak",
        width: "33%",
        color: "#ef4444",
      };
    }

    if (password.length < 10) {
      return {
        text: "Medium",
        width: "66%",
        color: "#f59e0b",
      };
    }

    return {
      text: "Strong",
      width: "100%",
      color: "#22c55e",
    };
  };

  const passwordStrength =
    getPasswordStrength(
      passwordData.newPassword
    );

  const passwordsMatch =
    passwordData.confirmPassword &&
    passwordData.newPassword ===
      passwordData.confirmPassword;

  const passwordsDontMatch =
    passwordData.confirmPassword &&
    passwordData.newPassword !==
      passwordData.confirmPassword;

  const loadProfile = async () => {
    try {
      const profileRes = await getProfile();
      const postRes = await getMyPosts();

      setProfile(profileRes.user);

      setStats(
        profileRes.stats || {
          totalPosts: 0,
          totalLikes: 0,
          totalComments: 0,
          totalViews: 0,
        }
      );

      setPosts(postRes.posts || []);

      setFormData({
        name: profileRes.user.name || "",
        bio: profileRes.user.bio || "",
        avatar: profileRes.user.avatar || "",
      });

      setPreviewImage(
        profileRes.user.avatar || ""
      );
      } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // ==========================================
    // Image Validation
    // ==========================================

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      return;
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    try {
      const data = new FormData();

      data.append("name", formData.name);
      data.append("bio", formData.bio);

      if (selectedImage) {
        data.append("image", selectedImage);
      }

      const res = await updateProfile(data);

      // ==========================================
      // Update Local & Session Storage
      // ==========================================

      const updatedUser =
        res?.user ||
        {
          ...profile,
          name: formData.name,
          bio: formData.bio,
          avatar:
            previewImage || profile.avatar,
        };

      if (localStorage.getItem("user")) {
        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );
      }

      if (sessionStorage.getItem("user")) {
        sessionStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );
      }

      setEditing(false);

      setSelectedImage(null);

      await loadProfile();

      alert("Profile updated successfully.");
    } catch (error) {
      console.error(error);

      alert(
        error?.response?.data?.message ||
          "Failed to update profile."
      );
    }
  };

  const handleChangePassword = async () => {
    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      return alert("Please fill all fields.");
    }

    if (
      passwordData.newPassword !==
      passwordData.confirmPassword
    ) {
      return alert("Passwords do not match.");
    }

    if (
      passwordData.newPassword.length < 6
    ) {
      return alert(
        "Password must be at least 6 characters."
      );
    }

    try {
      setPasswordLoading(true);

      const res = await changePassword({
        currentPassword:
          passwordData.currentPassword,
        newPassword:
          passwordData.newPassword,
      });

      alert(
        res.message ||
          "Password changed successfully."
      );

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      console.error(error);

      alert(
        error?.response?.data?.message ||
          "Failed to change password."
      );
    } finally {
      setPasswordLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        Loading Profile...
      </div>
    );
  }

  return (
    <div className="profile-page">
        {/* =========================
          TOP PROFILE CARD
      ========================== */}

      <div className="profile-top-card">

        <div className="profile-avatar">

          {previewImage ? (
            <img
              src={previewImage}
              alt={formData.name}
            />
          ) : (
            <User size={70} />
          )}

          {editing && (
            <>
              <label
                htmlFor="profile-image"
                className="camera-btn"
              >
                <Camera size={20} />
              </label>

              <input
                id="profile-image"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </>
          )}

        </div>

        <div className="profile-details">

          {editing ? (
            <>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Full Name"
              />

              <textarea
                rows="4"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                placeholder="Write something about yourself..."
              />
            </>
          ) : (
            <>
              <h2>{profile.name}</h2>

              <p className="profile-email">
                <Mail size={16} />
                {profile.email}
              </p>

              <span className="role-badge">
                {profile.role}
              </span>

              <p className="profile-bio">
                {profile.bio || "No bio added yet."}
              </p>

              <p className="join-date">
                <Calendar size={15} />
                Joined{" "}
                {new Date(
                  profile.createdAt
                ).toLocaleDateString()}
              </p>
            </>
          )}

        </div>

        <div className="profile-action-area">

          {editing ? (
            <>
              <button
                className="save-btn"
                onClick={handleSave}
              >
                <Save size={18} />
                Save
              </button>

              <button
                className="cancel-btn"
                onClick={() => {
                  setEditing(false);

                  setSelectedImage(null);

                  setPreviewImage(
                    profile.avatar || ""
                  );

                  setFormData({
                    name: profile.name || "",
                    bio: profile.bio || "",
                    avatar: profile.avatar || "",
                  });
                }}
              >
                <X size={18} />
                Cancel
              </button>
            </>
          ) : (
            <button
              className="edit-btn"
              onClick={() => setEditing(true)}
            >
              <Edit size={18} />
              Edit Profile
            </button>
          )}

        </div>

      </div>

      {/* =========================
          CHANGE PASSWORD
      ========================== */}

      <div className="change-password-card">

        <h2>
          <Lock size={22} />
          Change Password
        </h2>

        <div className="password-input-wrapper">

          <input
            type={
              showCurrentPassword
                ? "text"
                : "password"
            }
            name="currentPassword"
            placeholder="Current Password"
            value={passwordData.currentPassword}
            onChange={handlePasswordChange}
          />

          <button
            type="button"
            className="password-toggle-btn"
            onClick={() =>
              setShowCurrentPassword(
                !showCurrentPassword
              )
            }
          >
            {showCurrentPassword ? (
              <EyeOff size={20} />
            ) : (
              <Eye size={20} />
            )}
          </button>

        </div>

        <div className="password-input-wrapper">

          <input
            type={
              showNewPassword
                ? "text"
                : "password"
            }
            name="newPassword"
            placeholder="New Password"
            value={passwordData.newPassword}
            onChange={handlePasswordChange}
          />

          <button
            type="button"
            className="password-toggle-btn"
            onClick={() =>
              setShowNewPassword(
                !showNewPassword
              )
            }
          >
            {showNewPassword ? (
              <EyeOff size={20} />
            ) : (
              <Eye size={20} />
            )}
          </button>

        </div>

        <div
          className="password-strength-bar"
        >
          <div
            className="password-strength-fill"
            style={{
              width: passwordStrength.width,
              background:
                passwordStrength.color,
            }}
          />
        </div>

        <p
          style={{
            color: passwordStrength.color,
            fontWeight: 600,
            marginBottom: "15px",
          }}
        >
          {passwordStrength.text}
        </p><div className="password-input-wrapper">

          <input
            type={
              showConfirmPassword
                ? "text"
                : "password"
            }
            name="confirmPassword"
            placeholder="Confirm New Password"
            value={passwordData.confirmPassword}
            onChange={handlePasswordChange}
          />

          <button
            type="button"
            className="password-toggle-btn"
            onClick={() =>
              setShowConfirmPassword(
                !showConfirmPassword
              )
            }
          >
            {showConfirmPassword ? (
              <EyeOff size={20} />
            ) : (
              <Eye size={20} />
            )}
          </button>

        </div>

        {passwordsMatch && (
          <div
            className="password-match success"
          >
            <CheckCircle size={18} />
            Passwords match.
          </div>
        )}

        {passwordsDontMatch && (
          <div
            className="password-match error"
          >
            <AlertCircle size={18} />
            Passwords do not match.
          </div>
        )}

        <button
          className="save-btn"
          onClick={handleChangePassword}
          disabled={passwordLoading}
        >
          <KeyRound size={18} />

          {passwordLoading
            ? "Updating..."
            : "Change Password"}
        </button>

      </div>

      {/* =========================
          BOTTOM SECTION
      ========================== */}

      <div className="profile-bottom">

        <div className="profile-stats">

          <div className="stat-card">
            <BookOpen size={24} />
            <h3>{stats.totalPosts}</h3>
            <p>Posts</p>
          </div>

          <div className="stat-card">
            <Heart size={24} />
            <h3>{stats.totalLikes}</h3>
            <p>Likes</p>
          </div>

          <div className="stat-card">
            <MessageCircle size={24} />
            <h3>{stats.totalComments}</h3>
            <p>Comments</p>
          </div>

          <div className="stat-card">
            <Eye size={24} />
            <h3>{stats.totalViews}</h3>
            <p>Views</p>
          </div>

        </div>

        <div className="recent-posts">

          <h2>Recent Posts</h2>

          {posts.length === 0 ? (
            <div className="empty-posts">
              You haven't published any posts yet.
            </div>
          ) : (
            posts.slice(0, 5).map((post) => (
              <div
                className="recent-post-card"
                key={post._id}
              >
                <h3>{post.title}</h3>

                <p>
                  {post.content?.length > 120
                    ? post.content.substring(
                        0,
                        120
                      ) + "..."
                    : post.content}
                </p>

                <div className="recent-post-meta">

                  <span>
                    <Heart size={15} />
                    {post.likes?.length || 0}
                  </span>

                  <span>
                    <MessageCircle size={15} />
                    {post.comments?.length || 0}
                  </span>

                  <span>
                    <Eye size={15} />
                    {post.views || 0}
                  </span>

                </div>

              </div>
            ))
          )}

        </div></div>

    </div>
  );
};

export default Profile;