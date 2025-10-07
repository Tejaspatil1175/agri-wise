import connectDB from './config/db.js';
import { config } from "dotenv";
import express from 'express';
import cookieParser from "cookie-parser";
import cors from "cors";
import fileUpload from "express-fileupload";
import errorMiddleware from "./middlewares/errorMiddleware.js";
import { v2 as cloudinary } from 'cloudinary';
import path from "path";
import { fileURLToPath } from 'url';
import authRoutes from "./router/authRoutes.js";
import cropRoutes from "./router/cropRoutes.js";
import marketRoutes from "./router/marketRoutes.js";
import supplyRoutes from "./router/supplyRoutes.js";
import chatbotRoutes from "./router/chatbotRoutes.js";
import scanPlantRoutes from "./router/scanPlantRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
config({ path: path.join(__dirname, "config/config.env") });

// Add this line after loading env variables to verify
console.log('MongoDB URI:', process.env.MONGO_URI);

// Cloudinary Configuration
cloudinary.config({
    cloud_name: "dltzbammz",
    api_key: "312547679826524",
    api_secret: "CZLq2Xm_rA8xn9DTtBh4UU34NtE"
});

const app = express();

// CORS Configuration
app.use(
  cors({
    origin: [process.env.FRONTEND_URL, process.env.DASHBOARD_URL],
    methods: ["GET", "POST", "DELETE", "PUT"],
    credentials: true,
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// File Upload Configuration
app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "/tmp/",
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  })
);

// Debug middleware - log all requests
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/supply", supplyRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/scan", scanPlantRoutes);

// Test route in main app
app.get("/", (req, res) => {
    res.json({ 
        message: "API is running",
        timestamp: new Date().toISOString()
    });
});

// Debug route to list all registered routes
app.get('/debug/routes', (req, res) => {
    const routes = [];
    app._router.stack.forEach(middleware => {
        if (middleware.route) {
            routes.push({
                path: middleware.route.path,
                methods: middleware.route.methods
            });
        } else if (middleware.name === 'router') {
            middleware.handle.stack.forEach(handler => {
                if (handler.route) {
                    routes.push({
                        path: handler.route.path,
                        methods: handler.route.methods
                    });
                }
            });
        }
    });
    res.json(routes);
});

// Handle 404 errors
app.use((req, res) => {
    console.log('404 error for path:', req.url); // Debug log
    res.status(404).json({
        success: false,
        message: `Route ${req.url} not found`,
        timestamp: new Date().toISOString()
    });
});

// Database Connection
connectDB();

// Error Middleware
app.use(errorMiddleware);

export default app;
