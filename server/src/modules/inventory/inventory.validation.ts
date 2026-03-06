import { z } from 'zod';

const objectIdSchema = z
    .string()
    .length(24, 'ID must be exactly 24 characters')
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

// --- GET /api/inventory/:productId/history ---
export const getInventoryHistorySchema = {
    params: z.object({ productId: objectIdSchema }),
    query: z.object({
        page: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
        limit: z.string().transform(Number).pipe(z.number().int().positive().max(100)).optional(),
    }),
};
