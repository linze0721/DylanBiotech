import { z } from 'zod';

// --- GET /api/analytics/financial and /api/analytics/inventory ---
// Both are GET-only with no query params currently used
// Providing a placeholder for future query param validation
export const analyticsQuerySchema = {
    query: z.object({
        startDate: z.string().datetime().optional(),
        endDate: z.string().datetime().optional(),
    }),
};
