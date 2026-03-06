import { z } from 'zod';

// --- PUT /api/settings/admin ---
export const updateSettingsSchema = {
    body: z.object({
        payment: z.object({
            razorpay: z.object({
                enabled: z.boolean().optional(),
                keyId: z.string().max(200).optional(),
                keySecret: z.string().max(200).optional(),
            }).optional(),
        }).optional(),
        tax: z.object({
            rate: z.number().min(0).max(100, 'Tax rate cannot exceed 100%').optional(),
            label: z.string().max(50).optional(),
        }).optional(),
        shipping: z.object({
            standardCost: z.number().min(0).optional(),
            freeShippingThreshold: z.number().min(0).optional(),
        }).optional(),
    }),
};
