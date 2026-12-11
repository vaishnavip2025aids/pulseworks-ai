
const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
    {
        fileName: {
            type: String,
            required: true
        },

        mimeType: {
            type: String,
            required: true
        },

        fileSize: {
            type: Number,
            required: true
        },

        cloudinaryPublicId: {
            type: String,
            default: null
        },

        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        chunkCount: {
            type: Number,
            default: 0
        },

        status: {
            type: String,
            enum: ["processing", "ready", "failed"],
            default: "processing"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Document", documentSchema);
