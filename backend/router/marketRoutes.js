import express from "express";
import { getMarketTrends, getMarketTrendById, addMarketTrend } from "../controller/marketController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { registerUser, loginUser } from "../controller/authController.js";

const router = express.Router();

// Get all market trends
router.get("/", getMarketTrends);

// Get market trend details by ID
router.get("/:id", getMarketTrendById);

// Add a new market trend (protected route)
router.post("/add", isAuthenticated, addMarketTrend);

export default router;
