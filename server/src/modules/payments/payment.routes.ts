import express from 'express';
import { protect } from '../auth/auth.middleware';
import { createPaymentOrder, verifyPaymentSignature } from './payment.controller';
import { handleRazorpayWebhook } from './payment.webhook';
import { validate } from '../core/middleware/validation.middleware';
import { createPaymentOrderSchema, verifyPaymentSignatureSchema } from './payment.validation';

const router = express.Router();

router.post('/checkout', protect, validate(createPaymentOrderSchema), createPaymentOrder);
router.post('/verify', protect, validate(verifyPaymentSignatureSchema), verifyPaymentSignature);

// Webhook endpoint - no auth required (validated by signature)
// Use express.raw() to get raw body for signature verification
router.post('/webhook', express.raw({ type: 'application/json' }), handleRazorpayWebhook);

export default router;
