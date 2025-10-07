import axios from "axios";

/**
 * Tracks supply chain status for a given crop using AI-based analytics.
 * @param {string} cropName - The name of the crop to track.
 * @returns {Promise<Object>} - The supply chain tracking result.
 */
export const trackSupplyChain = async (cropName) => {
  try {
    const response = await axios.post(
      process.env.SUPPLY_CHAIN_API_URL, // AI supply chain tracking API endpoint
      { crop: cropName },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.SUPPLY_CHAIN_API_KEY}`, // API authentication
        },
      }
    );

    return response.data; // Expected data: logistics status, demand-supply insights, optimization suggestions
  } catch (error) {
    console.error("Supply chain tracking error:", error);
    throw new Error("Failed to track supply chain status.");
  }
};
