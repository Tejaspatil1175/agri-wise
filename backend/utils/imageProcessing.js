import cv from "opencv4nodejs";
import fs from "fs";
import path from "path";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Function to process and analyze an image for crop disease detection.
 * @param {string} imagePath - The local file path of the image.
 * @returns {Promise<string>} - The Cloudinary URL of the processed image.
 */
export const processImage = async (imagePath) => {
  try {
    // Load the image
    const image = cv.imread(imagePath);

    // Convert to grayscale
    const grayImage = image.bgrToGray();

    // Apply Gaussian blur
    const blurredImage = grayImage.gaussianBlur(new cv.Size(5, 5), 1.5);

    // Edge detection using Canny
    const edges = blurredImage.canny(50, 150);

    // Save the processed image temporarily
    const processedPath = path.join(__dirname, "../tmp/processed.jpg");
    cv.imwrite(processedPath, edges);

    // Upload processed image to Cloudinary
    const result = await cloudinary.uploader.upload(processedPath, {
      folder: "crop_analysis",
    });

    // Delete the local temporary file
    fs.unlinkSync(processedPath);

    return result.secure_url;
  } catch (error) {
    console.error("Error processing image:", error);
    throw new Error("Image processing failed");
  }
};
