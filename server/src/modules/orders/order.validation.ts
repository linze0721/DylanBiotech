import { z } from 'zod';

// Shared ObjectId schema
const objectIdSchema = z
    .string()
    .length(24, 'ID must be exactly 24 characters')
    .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format');

// Pagination schema (reused by multiple endpoints)
const paginationQuery = z.object({
    page: z.string().transform(Number).pipe(z.number().int().positive()).optional(),
    limit: z.string().transform(Number).pipe(z.number().int().positive().max(100)).optional(),
});

// --- POST /api/orders (create order) ---
export const createOrderSchema = {
    body: z.object({
        items: z.array(z.object({
            productId: objectIdSchema,
            quantity: z.number().int().positive('Quantity must be at least 1'),
            variant: z.object({
                size: z.string().optional(),
                color: z.string().optional(),
            }).optional(),
        })).min(1, 'At least one item is required'),
        paymentMethod: z.enum(['COD', 'Online'], { message: 'Payment method must be COD or Online' }),
        addressId: objectIdSchema,
        couponCode: z.string().optional(),
        razorpayPaymentId: z.string().optional(),
        razorpayOrderId: z.string().optional(),
        razorpaySignature: z.string().optional(),
    }),
};

// --- GET /api/orders (my orders) ---
export const getMyOrdersSchema = {
    query: paginationQuery,
};

// --- GET /api/orders/:id ---
export const getOrderByIdSchema = {
    params: z.object({ id: objectIdSchema }),
};

// --- PUT /api/orders/:id/cancel ---
export const cancelOrderSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        reason: z.string().max(500, 'Reason cannot exceed 500 characters').optional(),
    }),
};

// --- POST /api/orders/:id/return-request ---
export const requestReturnSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        reason: z.string().min(1, 'Reason is required').max(500),
        comment: z.string().max(1000).optional(),
    }),
};

// --- GET /api/orders/admin/all ---
export const getAllOrdersSchema = {
    query: paginationQuery.extend({
        status: z.enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']).optional(),
    }),
};

// --- GET /api/orders/admin/:id ---
export const getAdminOrderByIdSchema = {
    params: z.object({ id: objectIdSchema }),
};

// --- PUT /api/orders/:id/status ---
export const updateOrderStatusSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        status: z.enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'], {
            message: 'Invalid order status',
        }),
        trackingNumber: z.string().optional(),
        note: z.string().max(500).optional(),
    }),
};

// --- PUT /api/orders/:id/return ---
export const updateReturnStatusSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        status: z.enum(['None', 'Requested', 'Approved', 'Rejected', 'Completed'], {
            message: 'Invalid return status',
        }),
        adminNote: z.string().max(500).optional(),
    }),
};

// --- PUT /api/orders/:id/tracking ---
export const updateTrackingInfoSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        carrier: z.string().min(1, 'Carrier is required').max(100),
        trackingNumber: z.string().min(1, 'Tracking number is required').max(100),
        trackingUrl: z.string().url('Must be a valid URL').optional(),
    }),
};

// --- PUT /api/orders/admin/:id/cancel ---
export const adminCancelOrderSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        reason: z.string().min(1, 'Cancellation reason is required').max(500),
    }),
};

// --- POST /api/orders/admin/:id/refund ---
export const processRefundSchema = {
    params: z.object({ id: objectIdSchema }),
    body: z.object({
        amount: z.number().positive('Refund amount must be greater than 0'),
        reason: z.string().min(1, 'Refund reason is required').max(500),
    }),
};
