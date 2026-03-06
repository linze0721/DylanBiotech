import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import app from '../../../app';

// Mock the HealthService
vi.mock('../health.service', () => ({
    checkHealth: vi.fn().mockResolvedValue({
        database: 'connected',
        redis: 'connected',
        env: 'ok',
    }),
}));

vi.mock('express-mongo-sanitize', () => {
    return {
        default: () => (req: any, res: any, next: any) => next(),
    };
});

describe('Server Smoke Test', () => {
    it('should return 200 OK on health check', async () => {
        const res = await request(app).get('/api/v1/health'); // Updated to v1

        // If /api/health doesn't exist yet, we can fall back to root '/'
        // But let's check if the route is mounted in app.ts: app.use("/api/health", healthRoutes)
        // It is.
        expect(res.status).toBe(200);
    });

    it('should return 200 OK on root', async () => {
        const res = await request(app).get('/');
        if (res.status !== 200) {
            console.error('Root route failed with:', res.status, res.body, res.text);
        }
        expect(res.status).toBe(200);
        expect(res.text).toContain('Server is running');
    });
});
