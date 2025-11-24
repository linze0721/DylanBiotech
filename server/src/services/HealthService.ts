import mongoose from "mongoose";
import { redisClient } from "../redis";

export const checkHealth = async () => {
    const result: any = {};

    // MongoDB
    try {
        await mongoose.connection.db?.admin().ping();
        result.database = "connected";
    } catch (error) {
        result.database = "disconnected";
    }

    // Redis
    try {
        const pong = await redisClient.ping();
        result.redis = pong === "PONG" ? "connected" : "disconnected";
    } catch (error) {
        result.redis = "disconnected";
    }

    // ENV checks
    const required = ["MONGO_URI", "JWT_ACCESS_SECRET"];
    const missing = required.filter((v) => !process.env[v]);
    result.env = missing.length === 0 ? "ok" : `missing: ${missing.join(", ")}`;

    // Meta
    result.uptime = process.uptime();
    result.timestamp = new Date().toISOString();

    return result;
}