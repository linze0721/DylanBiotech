import dotenv from 'dotenv';
dotenv.config();


// Helper to ensure critical secrets are present
function checkRequiredEnv(key: string): string {
    const value = process.env[key];
    if (!value) {
        throw new Error(`FATAL ERROR: Environment variable ${key} is missing.`);
    }
    return value;
}

export const JWT_ACCESS_SECRET = checkRequiredEnv('JWT_ACCESS_SECRET');
export const JWT_REFRESH_SECRET = checkRequiredEnv('JWT_REFRESH_SECRET');
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const PORT = process.env.PORT || 5001;
export const MONGO_URI = process.env.MONGO_URI;
// Automatically select Redis URL based on environment
export const REDIS_URL = process.env.REDIS_URL || (NODE_ENV === 'production' ? process.env.REDIS_URL_PROD : process.env.REDIS_URL_DEV);
export const JWT_SECRET = process.env.JWT_SECRET || JWT_ACCESS_SECRET; // Use validated access secret as fallback
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;
export const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
export const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
export const EMAIL_USER = process.env.EMAIL_USER;
export const EMAIL_PASS = process.env.EMAIL_PASS;
export const FRONTEND_URL = process.env.FRONTEND_URL;
export const CORS_ORIGINS = process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:3001,http://localhost:3003,http://localhost:5173,http://localhost:5001';
