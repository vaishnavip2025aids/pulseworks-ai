
const path = require("path");


require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");

const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");
const documentRoutes = require("./routes/documentRoutes");
const activityRoutes = require("./routes/activityRoutes");
const chatRoutes = require("./routes/chatRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();
// Trust Render's reverse proxy for HTTPS detection
app.set("trust proxy", 1);
// Allowed frontend origins
const allowedOrigins = (
    process.env.CLIENT_URL || "http://localhost:5173"
)
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

// Security headers
app.use(helmet());

// CORS configuration
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
}));


// HTTPS enforcement in production
app.use((req, res, next) => {
    if (
        process.env.NODE_ENV === "production" &&
        !req.secure
    ) {
        return res.redirect(
            308,
            `https://${req.get("host")}${req.originalUrl}`
        );
    }

    next();
});

// Request parsing and sanitization
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({
    extended: false,
    limit: "10kb"
}));
app.use(cookieParser());
app.use(mongoSanitize());

// Health check
app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "PulseWorks API is running",
        environment: process.env.NODE_ENV
    });
});

// Root endpoint
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "PulseWorks Backend API is running"
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/chat", chatRoutes);

// 404 handler
app.use((req, res, next) => {
    const error = new Error("API route not found");
    error.statusCode = 404;
    next(error);
});

// Global error handler
app.use(errorMiddleware);

module.exports = app;
