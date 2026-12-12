
require("dotenv").config();

const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");
const { initializeSocket } = require("./socket/socket");

// Validate JWT secret
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
}

// Render reverse proxy support
app.set("trust proxy", 1);

// Create HTTP server
const server = http.createServer(app);

// Allowed frontend origins
const allowedOrigins = (
    process.env.CLIENT_URL || "http://localhost:5173"
)
    .split(",")
    .map(origin => origin.trim())
    .filter(Boolean);

// Dynamic port
const PORT = process.env.PORT || 4000;

async function startServer() {
    try {
        await connectDB();

        // Initialize Socket.IO
        initializeSocket(server, allowedOrigins);

        server.listen(PORT, "0.0.0.0", () => {
            console.log(`PulseWorks Backend running on port ${PORT}`);
            console.log("Socket.IO server initialized");
            console.log(`Environment: ${process.env.NODE_ENV}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();


module.exports = server;
