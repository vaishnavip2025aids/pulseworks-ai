const express = require("express");
const router = express.Router();

const {
    createUser,
    getUsers,
    getUserById,
    updateUser,
    deleteUser
} = require("../controllers/userController");

const validate = require("../middleware/validate");

const {
    createUserValidation,
    updateUserValidation
} = require("../controllers/userValidation");

router.post("/", validate(createUserValidation), createUser);

router.get("/", getUsers);

router.get("/:id", getUserById);

router.put("/:id", validate(updateUserValidation), updateUser);

router.delete("/:id", deleteUser);

module.exports = router;