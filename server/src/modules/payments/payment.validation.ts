import { z } from 'zod';

// --- POST /api/payment/checkout ---
export const createPaymentOrderSchema = {
    body: z.object({
        amount: z.number().positive('Amount must be greater than 0'),
    }),
};

// --- POST /api/payment/verify ---
export const verifyPaymentSignatureSchema = {
    body: z.object({
        razorpay_order_id: z.string().min(1, 'Razorpay order ID is required'),
        razorpay_payment_id: z.string().min(1, 'Razorpay payment ID is required'),
        razorpay_signature: z.string().min(1, 'Razorpay signature is required'),
    }),
};
