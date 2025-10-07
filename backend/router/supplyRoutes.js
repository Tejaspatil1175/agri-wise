import express from "express";
import { getSupplyChains, getSupplyChainById, addSupplyChain } from "../controller/supplyController.js";
import { isAuthenticated } from "../middlewares/authMiddleware.js";
import { addVillageData } from '../controllers/villageController.js';

const router = express.Router();

// Get all supply chain records
router.get("/", getSupplyChains);

// Get supply chain details by ID
router.get("/:id", getSupplyChainById);

// Add a new supply chain record (protected route)
router.post("/add", isAuthenticated, addSupplyChain);

// Add village data
router.post("/add", isAuthenticated, addVillageData);

export default router;
