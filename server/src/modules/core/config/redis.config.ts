// src/redis.ts
import { createClient } from "redis"
import { REDIS_URL } from "./env.config"
import logger from "../utils/logger"

const redisClient = createClient({
  url: REDIS_URL,
  socket: {
    connectTimeout: 500, // 500ms connection timeout
    reconnectStrategy: false, // Don't try to reconnect indefinitely, just fail
  }
})

redisClient.on("error", (err) => logger.error("Redis Client Error", err))
redisClient.on("connect", () => logger.info("✅ Redis Client Connected"))

async function connectRedis() {
  try {
    await redisClient.connect()
    logger.info("✅ Redis Client Connected Successfully")
  } catch (error) {
    logger.error("❌ Redis Connection Failed (Proceeding without Redis):", error)
  }
}

export { redisClient, connectRedis }

