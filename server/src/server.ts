import dotenv from 'dotenv';
dotenv.config();

import app from './app';
import connectDB from './modules/core/config/db.config';
import { connectRedis } from './modules/core/config/redis.config';
import logger from './modules/core/utils/logger';
import http from 'http';
import { PORT, NODE_ENV } from './modules/core/config/env.config';

// Create HTTP server separate from Express app
const server = http.createServer(app);

// Connect to Databases and Start Server
const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();


    server.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT} in ${NODE_ENV} mode`);
    });


    // Optimization: Enable Keep-Alive to reuse connections and reduce latency
    server.keepAliveTimeout = 65000; // Ensure it's higher than load balancer timeout (usually 60s)
    server.headersTimeout = 66000; // Must be higher than keepAliveTimeout

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful Shutdown Logic
const gracefulShutdown = (signal: string) => {
  logger.info(`${signal} signal received: closing HTTP server`);
  server.close(async () => {
    logger.info('HTTP server closed');
    try {
      // Close DB connections
      const mongoose = await import('mongoose');
      if (mongoose.default && mongoose.default.connection) {
        await mongoose.default.connection.close(false);
      } else if (mongoose.connection) {
        await mongoose.connection.close(false);
      }
      logger.info('MongoDB connection closed');

      // Close Redis if needed (redisClient.quit())

      process.exit(0);
    } catch (err) {
      logger.error('Error during shutdown', err);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle Uncaught Exceptions
process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

// Handle Unhandled Rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});