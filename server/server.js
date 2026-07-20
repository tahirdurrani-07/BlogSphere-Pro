const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");

// ==========================================
// Load Environment Variables
// ==========================================
dotenv.config();

// ==========================================
// Database Connection
// ==========================================
const connectDB = require("./config/db");

// ==========================================
// Route Imports
// ==========================================
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const commentRoutes = require("./routes/commentRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

// ==========================================
// Error Middleware
// ==========================================
const errorHandler = require("./middleware/errorMiddleware");

// ==========================================
// Connect Database
// ==========================================
connectDB();

// ==========================================
// Initialize Express
// ==========================================
const app = express();

// ==========================================
// Security & Global Middlewares
// ==========================================
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
    credentials: true,
  })
);

app.use(helmet());

app.use(
  mongoSanitize({
    replaceWith: "_",
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ==========================================
// Root Route
// ==========================================
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 Welcome to BlogSphere Pro API",
    version: "1.0.0",
    status: "Running",
  });
});

// ==========================================
// API Routes
// ==========================================
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/upload", uploadRoutes);

// ==========================================
// 404 Handler
// ==========================================
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// ==========================================
// Global Error Handler
// ==========================================
app.use(errorHandler);

// ==========================================
// Start Server
// ==========================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});