require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const mongoSanitize = require("express-mongo-sanitize");

const connectDB = require("./config/db");

const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/userRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// 1. SECURITY HEADERS USING HELMET
app.use(helmet());

// 2. CORS RESTRICTION
const allowedOrigins = (
    process.env.CLIENT_URL || "http://localhost:5173"
).split(",").map(origin => origin.trim());

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests without an Origin header, such as Postman.
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        const error = new Error("Origin not allowed by CORS");
        error.statusCode = 403;
        callback(error);
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false
}));

// 3. BODY PARSING
app.use(express.json({ limit: "10kb" }));

app.use(express.urlencoded({
    extended: false,
    limit: "10kb"
}));

// 4. MONGODB INJECTION SANITIZATION
app.use(mongoSanitize());

// 5. HEALTH CHECK
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "PulseWorks Backend API is running"
    });
});

// 6. API ROUTES
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

// 7. INVALID ROUTE HANDLER
app.use((req, res, next) => {
    const error = new Error("API route not found");
    error.statusCode = 404;
    next(error);
});

// 8. GLOBAL ERROR HANDLER
app.use(errorMiddleware);

// 9. START SERVER AFTER DATABASE CONNECTION
const PORT = process.env.PORT || 4000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`PulseWorks Backend running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();