import { z } from 'zod';

const objectIdSchema = z
    .string()
    .length(24, 'ID must be exactly 24 characters')
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

// --- POST /api/reviews (create review) ---
export const createReviewSchema = {
    body: z.object({
        product: objectIdSchema,
        rating: z.number().int().min(1, 'Rating must be 1-5').max(5, 'Rating must be 1-5'),
        comment: z.string().max(1000, 'Comment cannot exceed 1000 characters').optional(),
        images: z.array(z.string().url('Invalid image URL')).max(5, 'Maximum 5 images').optional(),
    }),
};

// --- GET /api/reviews/product/:productId ---
export const getProductReviewsSchema = {
    params: z.object({ productId: objectIdSchema }),
};

// --- GET /api/reviews/admin/all ---
export const getAllReviewsAdminSchema = {
    query: z.object({
        status: z.enum(['Pending', 'Approved', 'Rejected']).optional(),
        page: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
        limit: z.string().transform(Number).pipe(z.number().int().positive().max(100)).optional(),
    }),
};

// --- PATCH /api/reviews/:id/status ---
export const updateReviewStatusSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        status: z.enum(['Pending', 'Approved', 'Rejected'], { message: 'Invalid review status' }),
    }),
};

// --- DELETE /api/reviews/:id ---
export const deleteReviewSchema = {
    params: z.object({ id: objectIdSchema }),
};
