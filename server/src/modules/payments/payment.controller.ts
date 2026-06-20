
import { Request, Response } from 'express';
import { PaymentService } from './payment.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { AppError } from '../core/errors/AppError';

const paymentService = new PaymentService();

/**
 * @desc    Create Razorpay Order
 * @route   POST /api/payment/checkout
 * @access  Private
 */
export const createPaymentOrder = catchAsync(async (req: Request, res: Response) => {
    const { amount } = req.body;

    const order = await paymentService.createOrder(amount);

    res.status(200).json(ApiResponse.success('Payment order created successfully', {
        success: true,
        order
    }));
});

/**
 * @desc    Verify Payment Signature (Optional standalone check)
 * @route   POST /api/payment/verify
 * @access  Private
 */
export const verifyPaymentSignature = catchAsync(async (req: Request, res: Response) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const isValid = await paymentService.verifyPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    );

    if (isValid) {
        res.status(200).json(ApiResponse.success('Payment verified', { success: true }));
    } else {
        throw new AppError('Invalid signature', 400);
    }
});

/**
 * @desc    Handle Razorpay Webhook
 * @route   POST /api/payment/webhook
 * @access  Public (verified by Razorpay signature)
 */
export const handleRazorpayWebhook = catchAsync(async (req: Request, res: Response) => {
    const signature = req.headers['x-razorpay-signature'];

    if (typeof signature !== 'string') {
        throw new AppError('Missing Razorpay webhook signature', 400);
    }

    if (!Buffer.isBuffer(req.body)) {
        throw new AppError('Invalid webhook payload', 400);
    }

    const rawBody = req.body;
    const isValid = await paymentService.verifyWebhookSignature(rawBody, signature);

    if (!isValid) {
        throw new AppError('Invalid webhook signature', 400);
    }

    try {
        const event = JSON.parse(rawBody.toString('utf8'));

        res.status(200).json(ApiResponse.success('Webhook processed successfully', {
            received: true,
            event: event.event
        }));
    } catch {
        throw new AppError('Invalid webhook JSON payload', 400);
    }
});
