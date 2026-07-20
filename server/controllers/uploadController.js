const cloudinary = require("../config/cloudinary");

// ==========================================
// @desc    Upload Image
// @route   POST /api/upload
// @access  Private
// ==========================================
const uploadImage = async (req, res) => {
  try {
    // ==========================================
    // Validate File
    // ==========================================
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image.",
      });
    }

    // ==========================================
    // Convert Buffer To Base64
    // ==========================================
    const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString(
      "base64"
    )}`;

    // ==========================================
    // Upload To Cloudinary
    // ==========================================
    const result = await cloudinary.uploader.upload(base64, {
      folder: "blogsphere",
      resource_type: "image",
      overwrite: false,
    });

    // ==========================================
    // Success Response
    // ==========================================
    return res.status(200).json({
      success: true,
      message: "Image uploaded successfully.",
      image: {
        url: result.secure_url,
        public_id: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
      },
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Image upload failed.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};

// ==========================================
// Export Controller
// ==========================================
module.exports = {
  uploadImage,
};