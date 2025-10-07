import express from "express";
import { getCrops, getCropById, createCrop } from "../controller/cropController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { registerUser, loginUser } from "../controller/authController.js";

const router = express.Router();

// Get all crops
router.get("/", getCrops);

// Get crop details by ID
router.get("/:id", getCropById);

// Add a new crop (protected route)
router.post("/add", isAuthenticated, createCrop);

// Remove or comment out the diagnose route until the function is implemented
// router.post("/diagnose", diagnoseCrop);

// Add your crop routes here
router.post('/', createCrop);

export default router;
