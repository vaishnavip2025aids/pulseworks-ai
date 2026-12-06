
const router = require("express").Router();

const { protect } = require("../middleware/authMiddleware");

const {
    getUsers,
    getMessages,
    sendMessage,
    markRead
} = require("../controllers/chatController");

router.use(protect);

router.get("/users", getUsers);
router.get("/messages/:userId", getMessages);
router.post("/messages", sendMessage);
router.patch("/read/:userId", markRead);

module.exports = router;
