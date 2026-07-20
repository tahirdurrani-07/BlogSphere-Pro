import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEye,
  FaEyeSlash,
  FaUser,
  FaEnvelope,
  FaLock,
} from "react-icons/fa";

import Input from "../components/UI/Input";
import Button from "../components/UI/Button";
import { registerUser } from "../services/authService";

import "../styles/Register.css";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const getPasswordStrength = () => {
    const password = formData.password;

    if (password.length < 6) return "Weak";
    if (password.length < 10) return "Medium";
    return "Strong";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.name ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      return setError("Please fill all fields.");
    }

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match.");
    }

    if (!formData.agree) {
      return setError("Please accept Terms & Conditions.");
    }

    try {
      setLoading(true);

      const response = await registerUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      setSuccess(response.message || "Registration Successful!");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
      } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h1>BlogSphere Pro</h1>
        <p>Create Your Account 🚀</p>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <form onSubmit={handleSubmit}>

          <Input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
            icon={<FaUser />}
          />

          <Input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            icon={<FaEnvelope />}
          />

          <Input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create password"
            icon={<FaLock />}
            rightIcon={showPassword ? <FaEyeSlash /> : <FaEye />}
            onRightIconClick={() =>
              setShowPassword(!showPassword)
            }
          />

          <small className={`strength ${getPasswordStrength().toLowerCase()}`}>
            Password Strength: {getPasswordStrength()}
          </small>

          <Input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
            icon={<FaLock />}
            rightIcon={
              showConfirmPassword ? <FaEyeSlash /> : <FaEye />
            }
            onRightIconClick={() =>
              setShowConfirmPassword(!showConfirmPassword)
            }
          />
          <div className="options">
            <label>
              <input
                type="checkbox"
                name="agree"
                checked={formData.agree}
                onChange={handleChange}
              />
              I agree to the Terms & Conditions
            </label>
          </div>

          <Button
            type="submit"
            variant="primary"
            disabled={loading}
          >
            {loading ? "Creating Account..." : "Register"}
          </Button>

        </form>

        <div className="login-link">
          <span>Already have an account?</span>
          <Link to="/login"> Login</Link>
        </div>

      </div>
    </div>
  );
};

export default Register;