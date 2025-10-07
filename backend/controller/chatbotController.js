import { getChatbotResponse } from "../utils/chatbotHelper.js";

// Handle chatbot queries
export const handleChatbotQuery = async (req, res) => {
    try {
        const { message } = req.body;
        const response = await getChatbotResponse(message);
        
        res.status(200).json({
            success: true,
            data: { reply: response }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
};
