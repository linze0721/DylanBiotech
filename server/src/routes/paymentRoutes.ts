import express from 'express';
import { protect } from '../middleware/authMiddleware';
import { createPaymentOrder, verifyPaymentSignature } from '../controllers/paymentController';

const router = express.Router();

router.post('/checkout', protect, createPaymentOrder);
router.post('/verify', protect, verifyPaymentSignature);

export default router;
