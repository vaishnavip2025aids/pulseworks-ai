
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

let io;

function parseCookies(cookieHeader = "") {
    const cookies = {};

    cookieHeader.split(";").forEach((part) => {
        const index = part.indexOf("=");

        if (index === -1) return;

        const key = part.substring(0, index).trim();
        const value = part.substring(index + 1).trim();

        try {
            cookies[key] = decodeURIComponent(value);
        } catch {
            cookies[key] = value;
        }
    });

    return cookies;
}


function initializeSocket(server, allowedOrigins) {
    io = new Server(server, {
        cors: {
            origin: allowedOrigins,
            methods: ["GET", "POST"],
            credentials: true
        },

        // Validate browser origins for Socket.IO connections
        allowRequest: (req, callback) => {
            const origin = req.headers.origin;

            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback("Origin not allowed", false);
        }
    });


    io.use(async (socket, next) => {
        try {
            const cookies = parseCookies(
                socket.handshake.headers.cookie || ""
            );

            const token = cookies.token;

            if (!token) {
                console.log("Socket Auth: token cookie missing");
                return next(new Error("Login cookie missing"));
            }

            if (!process.env.JWT_SECRET) {
                return next(new Error("JWT_SECRET missing"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            if (!decoded.id) {
                return next(new Error("Invalid JWT payload"));
            }

            const user = await User.findById(decoded.id)
                .select("-password");

            if (!user) {
                return next(new Error("User not found"));
            }

            socket.user = user;

            next();

        } catch (error) {
            console.error("Socket authentication error:", error.message);
            next(new Error(error.message));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.user._id.toString();

        socket.join(`user:${userId}`);
        socket.join("workspace");

        console.log(`Socket connected: ${socket.user.name}`);

        socket.emit("socket:ready", {
            message: "Connected to PulseWorks",
            userId
        });

        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${socket.user.name}`);
        });
    });

    return io;
}

function getIO() {
    if (!io) {
        throw new Error("Socket.IO is not initialized");
    }

    return io;
}

module.exports = {
    initializeSocket,
    getIO
};
