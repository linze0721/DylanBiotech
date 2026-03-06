import { z } from 'zod';

const objectIdSchema = z
    .string()
    .length(24, 'ID must be exactly 24 characters')
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

// --- POST /api/coupons/validate (public) ---
export const validateCouponSchema = {
    body: z.object({
        code: z.string().min(1, 'Coupon code is required').max(50).trim(),
        amount: z.number().positive('Amount must be positive'),
    }),
};

// --- POST /api/coupons (admin create) ---
export const createCouponSchema = {
    body: z.object({
        code: z.string().min(1, 'Coupon code is required').max(50).trim().toUpperCase(),
        type: z.enum(['PERCENTAGE', 'FIXED_AMOUNT'], { message: 'Discount type must be PERCENTAGE or FIXED_AMOUNT' }),
        value: z.number().positive('Discount value must be positive'),
        minPurchaseAmount: z.number().min(0).optional().default(0),
        maxDiscountAmount: z.number().positive().optional(),
        startDate: z.string().datetime({ message: 'Invalid start date format' }),
        endDate: z.string().datetime({ message: 'Invalid end date format' }),
        usageLimit: z.number().int().positive().optional(),
        isActive: z.boolean().optional().default(true),
    }),
};

// --- GET /api/coupons (admin list) ---
export const getCouponsSchema = {
    query: z.object({
        page: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
        limit: z.string().transform(Number).pipe(z.number().int().positive().max(100)).optional(),
        search: z.string().max(100).optional(),
        isActive: z.string().transform((val) => val === 'true').optional(),
    }),
};

// --- GET/PUT/DELETE /api/coupons/:id ---
export const couponByIdSchema = {
    params: z.object({ id: objectIdSchema }),
};

// --- PUT /api/coupons/:id (update) ---
export const updateCouponSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        code: z.string().min(1).max(50).trim().toUpperCase().optional(),
        type: z.enum(['PERCENTAGE', 'FIXED_AMOUNT']).optional(),
        value: z.number().positive().optional(),
        minPurchaseAmount: z.number().min(0).optional(),
        maxDiscountAmount: z.number().positive().optional(),
        startDate: z.string().datetime().optional(),
        endDate: z.string().datetime().optional(),
        usageLimit: z.number().int().positive().optional(),
        isActive: z.boolean().optional(),
    }),
};

// --- POST /api/coupons/bulk-delete ---
export const bulkDeleteCouponsSchema = {
    body: z.object({
        ids: z.array(objectIdSchema).min(1, 'At least one ID is required'),
    }),
};
