import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import { PaymentService } from '../services/PaymentService';

/**
 * @desc    Create Razorpay Order
 * @route   POST /api/payment/checkout
 * @access  Private
 */
export const createPaymentOrder = asyncHandler(async (req: Request, res: Response) => {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
        res.status(400);
        throw new Error('Invalid amount');
    }

    try {
        const order = await PaymentService.createOrder(amount);

        res.json({
            success: true,
            order
        });
    } catch (error: any) {
        res.status(400);
        throw new Error(error.message || 'Payment initialization failed');
    }
});

/**
 * @desc    Verify Payment Signature (Optional standalone check)
 * @route   POST /api/payment/verify
 * @access  Private
 */
export const verifyPaymentSignature = asyncHandler(async (req: Request, res: Response) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const isValid = await PaymentService.verifyPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    );

    if (isValid) {
        res.json({ success: true, message: 'Payment verified' });
    } else {
        res.status(400);
        throw new Error('Invalid signature');
    }
});
