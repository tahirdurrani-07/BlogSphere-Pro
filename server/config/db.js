const mongoose = require("mongoose");

// ==========================================
// Connect MongoDB
// ==========================================
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(
      process.env.MONGO_URI,
      {
        autoIndex: false,
      }
    );

    console.log(
      `✅ MongoDB Connected: ${conn.connection.host}`
    );

  } catch (error) {
    console.error(
      "❌ MongoDB Connection Error:",
      error.message
    );

    process.exit(1);
  }
};

// ==========================================
// Export Database Connection
// ==========================================
module.exports = connectDB;