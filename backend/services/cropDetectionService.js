import axios from "axios";

/**
 * Analyzes crop images for disease detection using an AI model.
 * @param {string} imageUrl - The URL of the crop image.
 * @returns {Promise<Object>} - The AI model's analysis result.
 */
export const analyzeCropImage = async (imageUrl) => {
  try {
    const response = await axios.post(
      process.env.CROP_DETECTION_API_URL, // AI crop detection API endpoint
      { image: imageUrl },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CROP_DETECTION_API_KEY}`, // API authentication
        },
      }
    );

    return response.data; // AI response (e.g., disease name, severity, suggestions)
  } catch (error) {
    console.error("Crop detection error:", error);
    throw new Error("Failed to analyze the crop image.");
  }
};
