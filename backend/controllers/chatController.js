
const Message = require("../models/Message");
const User = require("../models/User");
const { getIO } = require("../socket/socket");

exports.getUsers = async (req, res, next) => {
    try {
        const users = await User.find({
            _id: { $ne: req.user._id }
        }).select("name email role department");

        res.json({ success: true, data: users });
    } catch (error) {
        next(error);
    }
};

exports.getMessages = async (req, res, next) => {
    try {
        const { userId } = req.params;

        const otherUser = await User.findById(userId).select("_id");

        if (!otherUser || userId === req.user._id.toString()) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const messages = await Message.find({
            $or: [
                { sender: req.user._id, receiver: userId },
                { sender: userId, receiver: req.user._id }
            ]
        })
            .sort({ createdAt: 1 })
            .limit(200)
            .populate("sender", "name")
            .populate("receiver", "name");

        await Message.updateMany(
            {
                sender: userId,
                receiver: req.user._id,
                read: false
            },
            { $set: { read: true } }
        );

        res.json({ success: true, data: messages });
    } catch (error) {
        next(error);
    }
};

exports.sendMessage = async (req, res, next) => {
    try {
        const { receiverId, content } = req.body;

        if (!receiverId || !content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Receiver and message are required"
            });
        }

        if (content.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Message cannot exceed 2000 characters"
            });
        }

        if (receiverId === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot message yourself"
            });
        }

        const receiver = await User.findById(receiverId).select("_id name");

        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Receiver not found"
            });
        }

        const message = await Message.create({
            sender: req.user._id,
            receiver: receiver._id,
            content: content.trim()
        });

        const populatedMessage = await Message.findById(message._id)
            .populate("sender", "name")
            .populate("receiver", "name");

        const io = getIO();

        // Deliver to the receiver's private room.
        io.to(`user:${receiver._id}`).emit(
            "chat:message",
            populatedMessage
        );

        // Notify receiver separately.
        io.to(`user:${receiver._id}`).emit(
            "notification:new",
            {
                type: "message",
                message: `${req.user.name} sent you a message`,
                senderId: req.user._id,
                senderName: req.user.name,
                createdAt: message.createdAt
            }
        );

        // Send confirmation to sender's other active sessions.
        io.to(`user:${req.user._id}`).emit(
            "chat:sent",
            populatedMessage
        );

        res.status(201).json({
            success: true,
            data: populatedMessage
        });

    } catch (error) {
        next(error);
    }
};

exports.markRead = async (req, res, next) => {
    try {
        const result = await Message.updateMany(
            {
                sender: req.params.userId,
                receiver: req.user._id,
                read: false
            },
            { $set: { read: true } }
        );

        res.json({
            success: true,
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        next(error);
    }
};
