/**
 * Razorpay Webhook Handler
 * 
 * WORKFLOW: Payment Webhook Processing
 * ====================================
 * 
 * RAZORPAY PAYMENT LIFECYCLE:
 * ==========================
 * 
 * Customer pays ──> Razorpay processes ──> Webhook fired ──> Server updates order
 *      │                                         │                │
 *      │                                         │                ▼
 *      │                                         │         ┌──────────────┐
 *      │                                         │         │  Order DB    │
 *      │                                         │         │  (MongoDB)   │
 *      │                                         │         └──────────────┘
 *      │                                         │
 *      ▼                                         ▼
 * ┌─────────┐                           ┌──────────────┐
 * │ Payment │                           │  Our Server  │
 * │  Page   │                           │  (This File) │
 * └─────────┘                           └──────────────┘
 * 
 * WEBHOOK EVENTS HANDLED:
 * =======================
 * 
 * 1. payment.captured
 *    ┌─────────────────────────────────────────────────────────────┐
 *    │  Razorpay confirms payment ──> Find order by notes.orderId  │
 *    │  ──> Update paymentInfo.status = PAID                       │
 *    │  ──> Store razorpayPaymentId                                │
 *    └─────────────────────────────────────────────────────────────┘
 * 
 * 2. payment.failed
 *    ┌─────────────────────────────────────────────────────────────┐
 *    │  Payment fails ──> Find order ──> If status was PENDING     │
 *    │  ──> Update paymentInfo.status = FAILED                     │
 *    │  ──> Store failure reason                                   │
 *    └─────────────────────────────────────────────────────────────┘
 * 
 * 3. refund.processed
 *    ┌─────────────────────────────────────────────────────────────┐
 *    │  Refund completed ──> Find order by payment_id              │
 *    │  ──> Update refundId, refundStatus, refundAmount            │
 *    └─────────────────────────────────────────────────────────────┘
 * 
 * 4. order.paid
 *    ┌─────────────────────────────────────────────────────────────┐
 *    │  Order fully paid ──> Find order ──> Update status = PAID   │
 *    │  ──> Store razorpayOrderId                                  │
 *    └─────────────────────────────────────────────────────────────┘
 * 
 * SECURITY - SIGNATURE VERIFICATION:
 * ==================================
 * 
 * Razorpay sends ──> X-Razorpay-Signature header
 *                           │
 *                           ▼
 *                    ┌──────────────┐
 *                    │  Our Server  │
 *                    │  Creates HMAC│
 *                    │  (SHA256)    │
 *                    └──────────────┘
 *                           │
 *                           ▼
 *                    Compare signatures using
 *                    crypto.timingSafeEqual()
 *                           │
 *                    ┌──────┴──────┐
 *                    │ Match?       │
 *                    └──────┬──────┘
 *                           │
 *              ┌────────────┼────────────┐
 *              ▼            ▼            ▼
 *            Yes         No            Error
 *              │            │            │
 *              ▼            ▼            ▼
 *         Process      Return 400    Return 500
 *         webhook      Invalid sig   Config error
 * 
 * ERROR HANDLING:
 * ==============
 * - Invalid signature: 400 Bad Request (but logged)
 * - Missing signature: 400 Bad Request
 * - Processing errors: 200 OK (prevents Razorpay retries)
 * - Always returns 200 to Razorpay to acknowledge receipt
 * 
 * ENVIRONMENT VARIABLES:
 * ======================
 * RAZORPAY_WEBHOOK_SECRET - Required for signature verification
 * Get from: Razorpay Dashboard → Webhooks → Secret
 */

import { Request, Response } from 'express';
import crypto from 'crypto';
import { PaymentService } from './payment.service';
import { OrderRepository } from '../orders/order.repository';
import logger from '../core/utils/logger';
import { OrderStatus, PaymentStatus } from '../orders/models/order.model';

const paymentService = new PaymentService();
const orderRepository = new OrderRepository();

/**
 * Verify Razorpay webhook signature
 */
const verifyWebhookSignature = (
    body: string,
    signature: string,
    secret: string
): boolean => {
    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body)
        .digest('hex');
    
    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
    );
};

/**
 * @desc    Handle Razorpay webhook events
 * @route   POST /api/payment/webhook
 * @access  Public (Razorpay only)
 */
export const handleRazorpayWebhook = async (req: Request, res: Response) => {
    try {
        const signature = req.headers['x-razorpay-signature'] as string;
        
        if (!signature) {
            logger.warn('Razorpay webhook: Missing signature');
            return res.status(400).json({ error: 'Missing signature' });
        }

        // Get webhook secret from environment
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
        
        if (!webhookSecret) {
            logger.error('Razorpay webhook secret not configured');
            return res.status(500).json({ error: 'Webhook secret not configured' });
        }

        // Verify signature
        const body = JSON.stringify(req.body);
        const isValid = verifyWebhookSignature(body, signature, webhookSecret);

        if (!isValid) {
            logger.warn('Razorpay webhook: Invalid signature');
            return res.status(400).json({ error: 'Invalid signature' });
        }

        const event = req.body;
        logger.info(`Razorpay webhook received: ${event.event}`);

        // Handle different event types
        switch (event.event) {
            case 'payment.captured':
                await handlePaymentCaptured(event.payload.payment.entity);
                break;

            case 'payment.failed':
                await handlePaymentFailed(event.payload.payment.entity);
                break;

            case 'refund.processed':
                await handleRefundProcessed(event.payload.refund.entity);
                break;

            case 'order.paid':
                await handleOrderPaid(event.payload.order.entity);
                break;

            default:
                logger.info(`Unhandled Razorpay event: ${event.event}`);
        }

        // Always return 200 to acknowledge receipt
        res.status(200).json({ received: true });
    } catch (error) {
        logger.error('Razorpay webhook error:', error);
        // Still return 200 to prevent Razorpay from retrying
        res.status(200).json({ received: true, error: 'Processing error' });
    }
};

/**
 * Handle payment.captured event
 */
const handlePaymentCaptured = async (payment: any) => {
    try {
        const orderId = payment.notes?.orderId;
        
        if (!orderId) {
            logger.warn('Payment captured: No orderId in payment notes', { paymentId: payment.id });
            return;
        }

        const order = await orderRepository.findById(orderId);
        
        if (!order) {
            logger.warn('Payment captured: Order not found', { orderId });
            return;
        }

        // Update order payment status
        if (order.paymentInfo.status !== PaymentStatus.PAID) {
            await orderRepository.update(orderId, {
                'paymentInfo.status': PaymentStatus.PAID,
                'paymentInfo.razorpayPaymentId': payment.id,
                'paymentInfo.paidAt': new Date(),
            });
            
            logger.info(`Order ${orderId} marked as PAID`);
        }
    } catch (error) {
        logger.error('Error handling payment.captured:', error);
    }
};

/**
 * Handle payment.failed event
 */
const handlePaymentFailed = async (payment: any) => {
    try {
        const orderId = payment.notes?.orderId;
        
        if (!orderId) {
            logger.warn('Payment failed: No orderId in payment notes', { paymentId: payment.id });
            return;
        }

        const order = await orderRepository.findById(orderId);
        
        if (!order) {
            logger.warn('Payment failed: Order not found', { orderId });
            return;
        }

        // Update order payment status
        if (order.paymentInfo.status === PaymentStatus.PENDING) {
            await orderRepository.update(orderId, {
                'paymentInfo.status': PaymentStatus.FAILED,
                'paymentInfo.failureReason': payment.error_description || payment.error_code || 'Payment failed',
            });
            
            logger.info(`Order ${orderId} marked as PAYMENT_FAILED`);
        }
    } catch (error) {
        logger.error('Error handling payment.failed:', error);
    }
};

/**
 * Handle refund.processed event
 */
const handleRefundProcessed = async (refund: any) => {
    try {
        const paymentId = refund.payment_id;
        
        // Find order by payment ID
        const order = await orderRepository.findOne({
            'paymentInfo.razorpayPaymentId': paymentId,
        });
        
        if (!order) {
            logger.warn('Refund processed: Order not found', { paymentId });
            return;
        }

        // Update order with refund info
        await orderRepository.update(order._id.toString(), {
            'paymentInfo.refundId': refund.id,
            'paymentInfo.refundStatus': refund.status,
            'paymentInfo.refundAmount': refund.amount / 100, // Convert from paise
        });

        logger.info(`Refund processed for order ${order._id}`);
    } catch (error) {
        logger.error('Error handling refund.processed:', error);
    }
};

/**
 * Handle order.paid event
 */
const handleOrderPaid = async (razorpayOrder: any) => {
    try {
        const orderId = razorpayOrder.notes?.orderId;
        
        if (!orderId) {
            logger.warn('Order paid: No orderId in razorpay order notes', { razorpayOrderId: razorpayOrder.id });
            return;
        }

        const order = await orderRepository.findById(orderId);
        
        if (!order) {
            logger.warn('Order paid: Order not found', { orderId });
            return;
        }

        // Update order if not already marked as paid
        if (order.paymentInfo.status !== PaymentStatus.PAID) {
            await orderRepository.update(orderId, {
                'paymentInfo.status': PaymentStatus.PAID,
                'paymentInfo.razorpayOrderId': razorpayOrder.id,
            });
            
            logger.info(`Order ${orderId} confirmed as PAID via order.paid webhook`);
        }
    } catch (error) {
        logger.error('Error handling order.paid:', error);
    }
};
