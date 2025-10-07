import axios from "axios";

/**
 * Fetches market trends and price predictions using an AI-based analysis service.
 * @param {string} cropName - The name of the crop to analyze.
 * @returns {Promise<Object>} - The market analysis result.
 */
export const getMarketTrends = async (cropName) => {
  try {
    const response = await axios.post(
      process.env.MARKET_ANALYSIS_API_URL, // AI market analysis API endpoint
      { crop: cropName },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.MARKET_ANALYSIS_API_KEY}`, // API authentication
        },
      }
    );

    return response.data; // Expected data: price trends, demand forecasts, recommendations
  } catch (error) {
    console.error("Market analysis error:", error);
    throw new Error("Failed to fetch market trends.");
  }
};
