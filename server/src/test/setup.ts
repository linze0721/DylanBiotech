import { beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import dotenv from 'dotenv';

dotenv.config();

let mongo: MongoMemoryServer;

beforeAll(async () => {
    // Start the in-memory MongoDB instance
    mongo = await MongoMemoryServer.create();
    const uri = mongo.getUri();

    // Connect Mongoose to the in-memory database
    // We strictly use this URI, ignoring whatever is in .env
    await mongoose.connect(uri);
});

beforeEach(async () => {
    // Clear all data between tests to ensure isolation
    if (mongoose.connection.db) {
        const collections = await mongoose.connection.db.collections();
        for (const collection of collections) {
            await collection.deleteMany({});
        }
    }
});

afterAll(async () => {
    // Cleanup
    if (mongo) {
        await mongoose.disconnect();
        await mongo.stop();
    }
});
