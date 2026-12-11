
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/documentUpload");
const rateLimit = require("express-rate-limit");

const {
    uploadDocument,
    getDocuments,
    deleteDocument,
    askDocumentQuestion
} = require("../controllers/documentController");

const documentUploadLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many document uploads. Try again later."
    }
});

const questionLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many questions. Try again later."
    }
});

router.use(protect);

router.post(
    "/upload",
    documentUploadLimiter,
    upload.single("document"),
    uploadDocument
);

router.get("/", getDocuments);

router.post("/ask", questionLimiter, askDocumentQuestion);

router.delete("/:id", deleteDocument);

module.exports = router;
