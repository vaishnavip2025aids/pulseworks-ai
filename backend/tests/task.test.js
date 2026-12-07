
require("./setup");

const request = require("supertest");

jest.mock("../socket/socket", () => ({
    initializeSocket: jest.fn(),
    getIO: () => ({
        to: () => ({
            emit: jest.fn()
        })
    })
}));

const app = require("../app");
const User = require("../models/User");
const Task = require("../models/Task");

describe("PulseWorks Task CRUD API", () => {

    let agent;
    let taskId;

    const taskData = {
        title: "Automated Testing",
        description: "Testing PulseWorks task API",
        assignee: "Test User",
        priority: "high",
        status: "todo",
        dueDate: "2027-01-15",
        tags: ["testing", "jest"]
    };

    beforeEach(async () => {

        agent = request.agent(app);

        await agent
            .post("/api/auth/register")
            .send({
                name: "Admin User",
                email: "admin@example.com",
                password: "Password123"
            });

        await User.updateOne(
            { email: "admin@example.com" },
            { $set: { role: "admin" } }
        );
    });

    test("POST /api/tasks - should create a task", async () => {

        const response = await agent
            .post("/api/tasks")
            .send(taskData);

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.data.title).toBe(taskData.title);

        taskId = response.body.data._id;

        expect(taskId).toBeDefined();
    });

    test("GET /api/tasks - should retrieve all tasks", async () => {

        await Task.create(taskData);

        const response = await agent
            .get("/api/tasks");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.count).toBe(1);
    });

    test("GET /api/tasks/:id - should retrieve a task", async () => {

        const task = await Task.create(taskData);

        const response = await agent
            .get(`/api/tasks/${task._id}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.data.title).toBe(taskData.title);
    });

    test("PUT /api/tasks/:id - should update a task", async () => {

        const task = await Task.create(taskData);

        const response = await agent
            .put(`/api/tasks/${task._id}`)
            .send({
                ...taskData,
                title: "Updated Testing Task",
                status: "in_progress"
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.data.title).toBe("Updated Testing Task");
        expect(response.body.data.status).toBe("in_progress");
    });

    test("DELETE /api/tasks/:id - should delete a task as admin", async () => {

        const task = await Task.create(taskData);

        const response = await agent
            .delete(`/api/tasks/${task._id}`);

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);

        const deletedTask = await Task.findById(task._id);

        expect(deletedTask).toBeNull();
    });

    test("POST /api/tasks - should reject invalid task data", async () => {

        const response = await agent
            .post("/api/tasks")
            .send({
                title: "A",
                assignee: "Test User",
                priority: "invalid",
                status: "todo",
                dueDate: "invalid-date"
            });

        expect(response.statusCode).toBe(400);
    });

    test("GET /api/tasks - should reject unauthorized requests", async () => {

        const response = await request(app)
            .get("/api/tasks");

        expect(response.statusCode).toBe(401);
    });

    test("DELETE /api/tasks/:id - should reject member access", async () => {

        const task = await Task.create(taskData);

        const memberAgent = request.agent(app);

        await memberAgent
            .post("/api/auth/register")
            .send({
                name: "Member User",
                email: "member@example.com",
                password: "Password123"
            });

        const response = await memberAgent
            .delete(`/api/tasks/${task._id}`);

        expect(response.statusCode).toBe(403);
    });

});
