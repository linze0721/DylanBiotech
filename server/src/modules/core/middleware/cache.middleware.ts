import { Request, Response, NextFunction } from 'express';
import { redisClient } from '../config/redis.config';
import logger from '../utils/logger';

export const cache = (durationInSeconds: number) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        if (req.method !== 'GET') {
            return next();
        }

        // Determine cache key based on original URL
        const key = `__express__${req.originalUrl || req.url}`;

        try {
            if (!redisClient.isReady) {
                return next();
            }

            const cachedBody = await redisClient.get(key);

            if (cachedBody) {
                logger.info(`Cache hit for ${key}`);
                const data = JSON.parse(cachedBody);
                res.json(data);
                return; // Explicitly return void to satisfy Express middleware typing
            }

            logger.info(`Cache miss for ${key}`);

            const originalJson = res.json.bind(res);
            res.json = (body: any): Response<any, Record<string, any>> => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    redisClient.setEx(key, durationInSeconds, JSON.stringify(body)).catch((err: any) => {
                        logger.error(`Redis SetEx Error for ${key}:`, err);
                    });
                }
                return originalJson(body);
            };

            return next();
        } catch (error) {
            logger.error(`Redis Cache Error for ${key}:`, error);
            return next();
        }
    };
};

export const clearCache = (pattern: string) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!redisClient.isReady) {
                return next();
            }

            let cursor = '0';
            const keysToDelete: string[] = [];

            do {
                const result = await redisClient.scan(cursor, {
                    MATCH: `*__express__${pattern}*`,
                    COUNT: 100
                });
                cursor = String(result.cursor);
                keysToDelete.push(...result.keys);
            } while (cursor !== '0');

            if (keysToDelete.length > 0) {
                await redisClient.del(keysToDelete);
                logger.info(`Cleared ${keysToDelete.length} keys for pattern ${pattern}`);
            }

            next();
        } catch (error) {
            logger.error(`Clear Cache Error:`, error);
            next();
        }
    }
};
