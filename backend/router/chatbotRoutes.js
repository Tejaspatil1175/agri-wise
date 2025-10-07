import express from "express";
import { handleChatbotQuery } from "../controller/chatbotController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Get AI-powered chatbot response (protected route)
router.post("/ask", isAuthenticated, handleChatbotQuery);

export default router;
