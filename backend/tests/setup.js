
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

// Allow enough time for MongoDB to start
jest.setTimeout(60000);

beforeAll(async () => {
    process.env.NODE_ENV = "test";

    process.env.JWT_SECRET =
        "pulseworks-jest-test-secret-key-123456789";

    process.env.BCRYPT_SALT_ROUNDS = "4";

    mongoServer = await MongoMemoryServer.create({
        instance: {
            dbName: "pulseworks_test"
        }
    });

    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri);

    console.log("Test MongoDB Connected Successfully");
});

afterEach(async () => {
    const collections = mongoose.connection.collections;

    for (const key of Object.keys(collections)) {
        await collections[key].deleteMany({});
    }
});

afterAll(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
    }

    if (mongoServer) {
        await mongoServer.stop();
    }

    console.log("Test MongoDB Disconnected");
});
