import mongoose from "mongoose";
import { redisClient } from "./config/redis.config";

export const checkHealth = async () => {
    const result: any = {};

    // MongoDB
    try {
        if (!mongoose.connection.db) throw new Error("Database not connected");
        await mongoose.connection.db.admin().ping();
        result.database = "connected";
    } catch (error) {
        console.error("Health Check DB Error:", error);
        result.database = "disconnected";
    }

    // Redis
    try {
        if (!redisClient.isOpen) throw new Error("Redis client not open");
        const pong = await redisClient.ping();
        result.redis = pong === "PONG" ? "connected" : "disconnected";
    } catch (error) {
        console.error("Health Check Redis Error:", error);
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