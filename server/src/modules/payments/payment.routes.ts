import express from 'express';
import { protect } from '../auth/auth.middleware';
import { createPaymentOrder, handleRazorpayWebhook, verifyPaymentSignature } from './payment.controller';
import { validate } from '../core/middleware/validation.middleware';
import { createPaymentOrderSchema, verifyPaymentSignatureSchema } from './payment.validation';

const router = express.Router();

router.post('/webhook', express.raw({ type: 'application/json', limit: '10kb' }), handleRazorpayWebhook);
router.post('/checkout', protect, validate(createPaymentOrderSchema), createPaymentOrder);
router.post('/verify', protect, validate(verifyPaymentSignatureSchema), verifyPaymentSignature);

export default router;
