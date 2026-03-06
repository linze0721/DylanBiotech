import mongoose from 'mongoose';
import { MONGO_URI } from './env.config';
import logger from '../utils/logger';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(MONGO_URI!, {
      maxPoolSize: 10,
      minPoolSize: 2,
      socketTimeoutMS: 45000,
    });
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`Error: ${(error as Error).message}`);
    process.exit(1);
  }
};

export default connectDB;