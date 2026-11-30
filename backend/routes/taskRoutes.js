const express = require("express");
const router = express.Router();

const {
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const validate = require("../middleware/validate");
const taskValidation = require("../controllers/taskValidation");

router.post("/", validate(taskValidation), createTask);

router.get("/", getTasks);

router.get("/:id", getTaskById);

router.put("/:id", validate(taskValidation), updateTask);

router.delete("/:id", deleteTask);

module.exports = router;