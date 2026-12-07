
require("dotenv").config();

const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");
const { initializeSocket } = require("./socket/socket");

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET must contain at least 32 characters");
}

const server = http.createServer(app);

const allowedOrigins = (
    process.env.CLIENT_URL || "http://localhost:5173"
).split(",").map(v => v.trim());

const PORT = process.env.PORT || 4000;

async function startServer() {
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
}

startServer();

module.exports = server;
