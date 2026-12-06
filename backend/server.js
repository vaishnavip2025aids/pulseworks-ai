
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const express = require("express");
const http = require("http");
const helmet = require("helmet");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");

const connectDB = require("./config/db");

const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/userRoutes");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");

const errorMiddleware = require("./middleware/errorMiddleware");
const { initializeSocket } = require("./socket/socket");

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
}

const app = express();
const server = http.createServer(app);

const allowedOrigins = (process.env.CLIENT_URL ||
    "http://localhost:5173")
    .split(",")
    .map(v => v.trim());

app.use(helmet());

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        callback(new Error("Origin not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type"],
    credentials: true
}));

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(cookieParser());
app.use(mongoSanitize());

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "PulseWorks Backend API is running"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);

// Add the new routes in the next step.
app.use("/api/activity", require("./routes/activityRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));

app.use((req, res, next) => {
    const error = new Error("API route not found");
    error.statusCode = 404;
    next(error);
});

app.use(errorMiddleware);

const PORT = process.env.PORT || 4000;

(async () => {
    try {
        await connectDB();

        initializeSocket(server, allowedOrigins);

        server.listen(PORT, () => {
            console.log(`PulseWorks Backend running on port ${PORT}`);
            console.log("Socket.IO server initialized");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
})();
