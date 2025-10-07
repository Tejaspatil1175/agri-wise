import axios from "axios";

/**
 * Sends a message to the AI-powered chatbot and retrieves a response.
 * @param {string} userMessage - The user's message or query.
 * @returns {Promise<string>} - The chatbot's response.
 */
export const getChatbotResponse = async (userMessage) => {
  try {
    const response = await axios.post(
      process.env.CHATBOT_API_URL, // AI Chatbot API endpoint
      { message: userMessage },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.CHATBOT_API_KEY}`, // API authentication
        },
      }
    );

    return response.data.reply || "Sorry, I couldn't understand that.";
  } catch (error) {
    console.error("Chatbot error:", error);
    return "An error occurred while processing your request.";
  }
};
