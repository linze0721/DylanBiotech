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

// --- POST /api/inventory/:productId/adjust ---
export const adjustStockSchema = {
    params: z.object({ productId: objectIdSchema }),
    body: z.object({
        adjustment: z.number().int().refine(val => val !== 0, 'Adjustment cannot be zero'),
        reason: z.string().min(1, 'Reason is required').max(500),
        variantSku: z.string().optional(),
    }),
};

// --- POST /api/inventory/bulk-update ---
export const bulkUpdateStockSchema = {
    body: z.object({
        updates: z.array(z.object({
            productId: objectIdSchema,
            adjustment: z.number().int().refine(val => val !== 0, 'Adjustment cannot be zero'),
            reason: z.string().min(1, 'Reason is required').max(500),
            variantSku: z.string().optional(),
        })).min(1, 'At least one update is required'),
    }),
};

// --- GET /api/inventory/report ---
export const getInventoryReportSchema = {
    query: z.object({
        lowStock: z.enum(['true', 'false']).optional(),
        outOfStock: z.enum(['true', 'false']).optional(),
        category: objectIdSchema.optional(),
        startDate: z.string().datetime().optional(),
        endDate: z.string().datetime().optional(),
    }),
};
