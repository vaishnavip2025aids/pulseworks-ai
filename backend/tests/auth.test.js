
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

describe("PulseWorks Authentication API", () => {

    const user = {
        name: "Test User",
        email: "test@example.com",
        password: "Password123"
    };

    test("POST /api/auth/register - should register a new user", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(response.statusCode).toBe(201);
        expect(response.body.success).toBe(true);
        expect(response.body.user.email).toBe(user.email);
        expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("POST /api/auth/register - should reject duplicate email", async () => {

        await User.create(user);

        const response = await request(app)
            .post("/api/auth/register")
            .send(user);

        expect(response.statusCode).toBe(409);
        expect(response.body.success).toBe(false);
    });

    test("POST /api/auth/register - should reject invalid data", async () => {

        const response = await request(app)
            .post("/api/auth/register")
            .send({
                name: "A",
                email: "wrong-email",
                password: "123"
            });

        expect(response.statusCode).toBe(400);
    });

    test("POST /api/auth/login - should login successfully", async () => {

        await User.create(user);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password: user.password
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.headers["set-cookie"]).toBeDefined();
    });

    test("POST /api/auth/login - should reject wrong password", async () => {

        await User.create(user);

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: user.email,
                password: "WrongPassword123"
            });

        expect(response.statusCode).toBe(401);
    });

    test("GET /api/auth/me - should reject unauthenticated user", async () => {

        const response = await request(app)
            .get("/api/auth/me");

        expect(response.statusCode).toBe(401);
    });

    test("GET /api/auth/me - should return authenticated user", async () => {

        const agent = request.agent(app);

        await agent
            .post("/api/auth/register")
            .send(user);

        const response = await agent
            .get("/api/auth/me");

        expect(response.statusCode).toBe(200);
        expect(response.body.user.email).toBe(user.email);
    });

    test("POST /api/auth/logout - should logout successfully", async () => {

        const response = await request(app)
            .post("/api/auth/logout");

        expect(response.statusCode).toBe(200);
        expect(response.body.success).toBe(true);
    });

});
