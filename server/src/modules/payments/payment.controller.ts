
import { Request, Response } from 'express';
import { PaymentService } from './payment.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { AppError } from '../core/errors/AppError';
import { OrderRepository } from '../orders/order.repository';
import { PaymentStatus } from '../orders/models/order.model';
import logger from '../core/utils/logger';

const paymentService = new PaymentService();
const orderRepository = new OrderRepository();

/**
 * Apply a verified Razorpay webhook event to the corresponding order.
 * Best-effort: the caller acknowledges the webhook regardless, so a transient
 * failure here does not trigger Razorpay retry storms.
 */
const processRazorpayEvent = async (event: any): Promise<void> => {
    switch (event?.event) {
        case 'payment.captured': {
            const payment = event.payload?.payment?.entity;
            const orderId = payment?.notes?.orderId;
            if (!orderId) { logger.warn('Razorpay webhook payment.captured: missing notes.orderId'); return; }
            const order = await orderRepository.findById(orderId);
            if (!order) { logger.warn(`Razorpay webhook payment.captured: order ${orderId} not found`); return; }
            if (order.paymentInfo.status !== PaymentStatus.PAID) {
                await orderRepository.update(orderId, {
                    'paymentInfo.status': PaymentStatus.PAID,
                    'paymentInfo.transactionId': payment.id,
                    'paymentInfo.paidAt': new Date(),
                });
                logger.info(`Order ${orderId} marked PAID via webhook`);
            }
            break;
        }
        case 'payment.failed': {
            const payment = event.payload?.payment?.entity;
            const orderId = payment?.notes?.orderId;
            if (!orderId) return;
            const order = await orderRepository.findById(orderId);
            if (order && order.paymentInfo.status === PaymentStatus.PENDING) {
                await orderRepository.update(orderId, { 'paymentInfo.status': PaymentStatus.FAILED });
                logger.info(`Order ${orderId} marked payment FAILED via webhook`);
            }
            break;
        }
        case 'refund.processed': {
            const refund = event.payload?.refund?.entity;
            const paymentId = refund?.payment_id;
            if (!paymentId) return;
            const order = await orderRepository.findOne({ 'paymentInfo.transactionId': paymentId });
            if (order && order.paymentInfo.status !== PaymentStatus.REFUNDED) {
                await orderRepository.update(order._id.toString(), { 'paymentInfo.status': PaymentStatus.REFUNDED });
                logger.info(`Order ${order._id} marked REFUNDED via webhook`);
            }
            break;
        }
        case 'order.paid': {
            const rzpOrder = event.payload?.order?.entity;
            const orderId = rzpOrder?.notes?.orderId;
            if (!orderId) return;
            const order = await orderRepository.findById(orderId);
            if (order && order.paymentInfo.status !== PaymentStatus.PAID) {
                await orderRepository.update(orderId, { 'paymentInfo.status': PaymentStatus.PAID });
                logger.info(`Order ${orderId} confirmed PAID via order.paid webhook`);
            }
            break;
        }
        default:
            logger.info(`Unhandled Razorpay webhook event: ${event?.event}`);
    }
};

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

    let event: any;
    try {
        event = JSON.parse(rawBody.toString('utf8'));
    } catch {
        throw new AppError('Invalid webhook JSON payload', 400);
    }

    // Signature is valid — apply the event best-effort and always acknowledge,
    // so Razorpay does not retry on transient processing errors.
    try {
        await processRazorpayEvent(event);
    } catch (err) {
        logger.error('Razorpay webhook processing error:', err);
    }

    res.status(200).json(ApiResponse.success('Webhook processed successfully', {
        received: true,
        event: event.event,
    }));
});
