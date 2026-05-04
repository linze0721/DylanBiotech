
import { OrderRepository } from "./order.repository";
import { ProductRepository } from "../products/product.repository";
import { ProductVariantRepository } from "../products/product-variant.repository";
import { CouponService } from "../promotions/coupon.service";
import { IOrder, OrderStatus, PaymentMethod, PaymentStatus, ReturnStatus } from "./models/order.model";
import { AppError } from "../core/errors/AppError";
import Address from "../users/models/address.model";
import { sendEmail } from "../communications/services/email.service";
import { smsService } from "../communications/services/sms.service";
import {
    generateOrderEmail,
    generateShippingEmail,
    generateDeliveryEmail,
    generateReturnRequestEmail,
    generateReturnStatusEmail
} from "../communications/templates/email.templates";
import User from '../users/models/user.model';
import logger from '../core/utils/logger';

export class OrderService {
    private orderRepository: OrderRepository;
    private productRepository: ProductRepository;
    private productVariantRepository: ProductVariantRepository;
    private couponService: CouponService;

    constructor() {
        this.orderRepository = new OrderRepository();
        this.productRepository = new ProductRepository();
        this.productVariantRepository = new ProductVariantRepository();
        this.couponService = new CouponService();
    }

    async createOrder(userId: string, userEmail: string, userName: string, orderData: any): Promise<IOrder> {
        const { items, addressId, paymentMethod, orderNotes, paymentStatus, transactionId, couponCode } = orderData;

        if (!items || items.length === 0) {
            throw new AppError("No order items provided", 400);
        }

        // Verify products and calculate pricing
        const orderItems = [];
        let subtotal = 0;
        let requiresShipping = false;

        for (const item of items) {
            const product = await this.productRepository.findById(item.productId);
            if (!product) throw new AppError(`Product not found: ${item.productId}`, 404);

            if (product.productType === 'physical' || !product.productType) {
                requiresShipping = true;
            }

            let price: number;
            let stock: number;
            let variantInfo = undefined;

            if (item.variantId) {
                const variant = await this.productVariantRepository.findById(item.variantId);
                if (!variant) throw new AppError(`Variant not found: ${item.variantId}`, 404);

                price = variant.price;
                stock = variant.stock;
                variantInfo = {
                    _id: variant._id,
                    name: variant.name,
                    image: variant.image
                };
            } else {
                price = product.price;
                stock = product.stock;
            }

            if (stock < item.quantity) {
                throw new AppError(`Insufficient stock for ${product.name}`, 400);
            }

            orderItems.push({
                product: product._id,
                productName: product.name,
                productImage: product.image,
                brand: product.brand,
                variant: variantInfo,
                quantity: item.quantity,
                price: price
            });

            subtotal += price * item.quantity;

            // Update stock
            if (item.variantId) {
                await this.productVariantRepository.update(item.variantId, { $inc: { stock: -item.quantity } });
            } else {
                await this.productRepository.update(product._id.toString(), { $inc: { stock: -item.quantity } });
            }
        }

        // Address Handling
        let shippingAddressData = undefined;
        if (requiresShipping) {
            if (!addressId) throw new AppError("Shipping address is required for physical products", 400);

            const address = await Address.findOne({ _id: addressId, userId });
            if (!address) throw new AppError("Address not found", 404);

            shippingAddressData = {
                name: address.name,
                phone: address.phone,
                street: address.street,
                landmark: address.landmark,
                city: address.city,
                state: address.state,
                zipCode: address.zipCode,
                country: address.country
            };
        } else if (addressId) {
            const address = await Address.findOne({ _id: addressId, userId });
            if (address) {
                shippingAddressData = {
                    name: address.name,
                    phone: address.phone,
                    street: address.street,
                    landmark: address.landmark,
                    city: address.city,
                    state: address.state,
                    zipCode: address.zipCode,
                    country: address.country
                };
            }
        }

        // Pricing
        const TAX_RATE = 0.18;
        const shippingCost = requiresShipping ? (subtotal > 500 ? 0 : 50) : 0;
        const tax = subtotal * TAX_RATE;
        let total = subtotal + tax + shippingCost;
        let discount = 0;
        let couponInfo = undefined;

        if (couponCode) {
            try {
                const couponResult = await this.couponService.validateCoupon(couponCode, subtotal);
                if (couponResult.isValid && couponResult.discount) {
                    discount = couponResult.discount;
                    total -= discount;
                    couponInfo = {
                        code: couponCode,
                        discountAmount: discount
                    };
                }
            } catch (error: unknown) {
                logger.error(`Coupon validation failed: ${error instanceof Error ? error.message : error}`);
            }
        }

        const order = await this.orderRepository.create({
            userId: userId as any,
            items: orderItems,
            shippingAddress: shippingAddressData,
            subtotal,
            tax,
            taxRate: TAX_RATE,
            shippingCost,
            discount,
            coupon: couponInfo,
            total,
            paymentInfo: {
                method: paymentMethod || PaymentMethod.COD,
                status: paymentStatus || (paymentMethod === PaymentMethod.COD ? PaymentStatus.PENDING : PaymentStatus.PENDING),
                transactionId: transactionId,
                paidAt: paymentStatus === PaymentStatus.PAID ? new Date() : undefined
            },
            orderNotes
        });

        if (couponInfo) {
            try {
                await this.couponService.incrementUsage(couponInfo.code);
            } catch (error: unknown) {
                logger.error(`Failed to increment coupon usage: ${error instanceof Error ? error.message : error}`);
            }
        }

        // Send Email
        if (userEmail) {
            const emailOrder = {
                ...order.toObject(),
                currUserName: userName
            };
            const html = generateOrderEmail(emailOrder);
            sendEmail({
                to: userEmail,
                subject: `Order Confirmation #${order._id}`,
                html
            }).catch((err: unknown) => logger.error(`Email send failed: ${err instanceof Error ? err.message : err}`));
        }

        return order;
    }

    async getMyOrders(userId: string, page: number, limit: number) {
        return await this.orderRepository.findByUser(userId, page, limit);
    }

    async getOrderById(orderId: string, userId: string) {
        const order = await this.orderRepository.findById(orderId);
        if (!order) throw new AppError("Order not found", 404);

        // Basic authorization check - ensure ownership
        if (order.userId.toString() !== userId.toString()) {
            throw new AppError("Not authorized to view this order", 403);
        }
        return await this.orderRepository.findOrderWithDetails(orderId);
    }

    async cancelOrder(orderId: string, userId: string, reason: string) {
        const order = await this.orderRepository.findById(orderId);
        if (!order) throw new AppError("Order not found", 404);

        if (order.userId.toString() !== userId.toString()) {
            throw new AppError("Not authorized to cancel this order", 403);
        }

        if (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELLED) {
            throw new AppError(`Cannot cancel order with status: ${order.status}`, 400);
        }

        // Restore stock
        for (const item of order.items) {
            if (item.variant && item.variant._id) {
                await this.productVariantRepository.update(item.variant._id.toString(), { $inc: { stock: item.quantity } });
            } else {
                await this.productRepository.update(item.product.toString(), { $inc: { stock: item.quantity } });
            }
        }

        order.status = OrderStatus.CANCELLED;
        order.isCancelled = true;
        order.cancelledAt = new Date();
        order.cancellationReason = reason || 'Cancelled by user';
        order.statusHistory.push({
            status: OrderStatus.CANCELLED,
            timestamp: new Date(),
            note: reason || 'Cancelled by user'
        });

        // We need save implementation in base repository or call update
        // BaseRepository.update might overwrite everything, better often to use Mongoose document save() if we fetched document
        // But BaseRepository returns lean() or document? 
        // BaseRepository.findById usually returns document by default unless lean() specified.
        // My BaseRepository implementation (assumed) likely returns Document. 
        // But wait! My previous view of BaseRepository showed usage of `this.model`
        // Check createOrder: it uses `this.orderRepository.create`.
        // The `findById` in my other repos returns promise of T | null.
        // If BaseRepository methods return documents, we can call save.
        // IF BaseRepository returns LEAN objects (as seen in category repo `lean()`), we MUST use update()

        // Let's assume standard update pattern:
        return await this.orderRepository.update(orderId, {
            status: OrderStatus.CANCELLED,
            isCancelled: true,
            cancelledAt: new Date(),
            cancellationReason: reason || 'Cancelled by user',
            statusHistory: order.statusHistory
        });
    }

    async updateOrderStatus(orderId: string, status: OrderStatus, trackingNumber?: string, note?: string) {
        const order = await this.orderRepository.findById(orderId);
        if (!order) throw new AppError("Order not found", 404);

        const updateData: any = { status };

        if (trackingNumber) updateData.trackingNumber = trackingNumber;
        if (status === OrderStatus.DELIVERED) updateData.deliveredAt = new Date();

        const newHistoryItem = {
            status,
            timestamp: new Date(),
            note: note || `Status updated to ${status}`
        };

        const updatedHistory = [...order.statusHistory, newHistoryItem];
        updateData.statusHistory = updatedHistory;

        const updatedOrder = await this.orderRepository.update(orderId, updateData);

        // Send status-specific emails
        this.sendStatusEmail(order.userId.toString(), { ...order.toObject?.() || order, ...updateData }, status)
            .catch((err: unknown) => logger.error(`Status email failed: ${err instanceof Error ? err.message : err}`));

        // Send SMS notification
        this.sendStatusSMS(order.userId.toString(), order.orderNumber || orderId, status)
            .catch((err: unknown) => logger.error(`Status SMS failed: ${err instanceof Error ? err.message : err}`));

        return updatedOrder;
    }

    /**
     * Helper: send email based on order status change
     */
    private async sendStatusEmail(userId: string, order: any, status: OrderStatus) {
        const user = await User.findById(userId);
        if (!user?.email) return;

        const emailOrder = { ...order, currUserName: user.name };
        let html: string | null = null;
        let subject = '';

        if (status === OrderStatus.SHIPPED) {
            html = generateShippingEmail(emailOrder);
            subject = `Your order #${order.orderNumber || order._id} has been shipped!`;
        } else if (status === OrderStatus.DELIVERED) {
            html = generateDeliveryEmail(emailOrder);
            subject = `Your order #${order.orderNumber || order._id} has been delivered!`;
        }

        if (html) {
            await sendEmail({ to: user.email, subject, html });
        }
    }

    /**
     * Helper: send SMS based on order status change
     */
    private async sendStatusSMS(userId: string, orderNumber: string, status: OrderStatus) {
        const user = await User.findById(userId);
        if (!user?.phone) return;

        await smsService.sendOrderStatusSMS(user.phone, orderNumber, status);
    }

    async getAllOrders(page: number, limit: number, status?: string) {
        const filter: any = {};
        if (status) filter.status = status;
        return await this.orderRepository.findAllWithFilters(filter, page, limit);
    }

    async getAdminOrderById(orderId: string) {
        const order = await this.orderRepository.findOrderWithDetails(orderId);
        if (!order) throw new AppError("Order not found", 404);
        return order;
    }

    async updateReturnStatus(orderId: string, status: ReturnStatus, adminNote?: string) {
        const order = await this.orderRepository.findById(orderId);
        if (!order) throw new AppError("Order not found", 404);

        const returnInfo = order.returnInfo || { status: ReturnStatus.NONE };
        returnInfo.status = status;
        returnInfo.processedAt = new Date();
        if (adminNote) returnInfo.adminNote = adminNote;

        const updatedOrder = await this.orderRepository.update(orderId, { returnInfo });

        // Send return status email if approved/rejected
        if (status === ReturnStatus.APPROVED || status === ReturnStatus.REJECTED) {
            const user = await User.findById(order.userId);
            if (user?.email) {
                const emailOrder = { ...order.toObject?.() || order, returnInfo, currUserName: user.name };
                const html = generateReturnStatusEmail(emailOrder, status);
                sendEmail({
                    to: user.email,
                    subject: `Return ${status === ReturnStatus.APPROVED ? 'Approved' : 'Update'} — Order #${order.orderNumber || order._id}`,
                    html
                }).catch((err: unknown) => logger.error(`Return status email failed: ${err instanceof Error ? err.message : err}`));
            }
        }

        return updatedOrder;
    }

    async updateTrackingInfo(orderId: string, carrier: string, trackingNumber: string, trackingUrl?: string) {
        const order = await this.orderRepository.findById(orderId);
        if (!order) throw new AppError("Order not found", 404);

        const trackingInfo = {
            carrier,
            trackingNumber,
            trackingUrl,
            shippedAt: order.trackingInfo?.shippedAt || new Date()
        };

        const updateData: any = {
            trackingInfo,
            trackingNumber
        };

        let statusChanged = false;
        if (order.status !== OrderStatus.SHIPPED && order.status !== OrderStatus.DELIVERED) {
            updateData.status = OrderStatus.SHIPPED;
            statusChanged = true;
            const newHistoryItem = {
                status: OrderStatus.SHIPPED,
                timestamp: new Date(),
                note: `Shipped via ${carrier}. Tracking: ${trackingNumber}`
            };
            updateData.statusHistory = [...order.statusHistory, newHistoryItem];
        }

        const updatedOrder = await this.orderRepository.update(orderId, updateData);

        // Send shipping email when tracking is added
        if (statusChanged || order.status === OrderStatus.SHIPPED) {
            this.sendStatusEmail(order.userId.toString(), { ...order.toObject?.() || order, ...updateData }, OrderStatus.SHIPPED)
                .catch((err: unknown) => logger.error(`Shipping email failed: ${err instanceof Error ? err.message : err}`));
        }

        return updatedOrder;
    }

    async requestReturn(orderId: string, userId: string, reason: string, comment?: string) {
        const order = await this.orderRepository.findById(orderId);
        if (!order) throw new AppError("Order not found", 404);

        if (order.userId.toString() !== userId.toString()) throw new AppError("Not authorized", 403);

        if (order.status !== OrderStatus.DELIVERED) throw new AppError("Only delivered orders can be returned", 400);
        if (order.returnInfo?.status && order.returnInfo.status !== ReturnStatus.NONE) {
            throw new AppError("Return already requested for this order", 400);
        }

        const returnInfo = {
            status: ReturnStatus.REQUESTED,
            reason,
            reasonNote: comment,
            requestedAt: new Date(),
            processedAt: undefined,
            adminNote: undefined
        };

        const updatedOrder = await this.orderRepository.update(orderId, { returnInfo });

        // Send return request confirmation email
        const user = await User.findById(userId);
        if (user?.email) {
            const emailOrder = { ...order.toObject?.() || order, returnInfo, currUserName: user.name };
            const html = generateReturnRequestEmail(emailOrder);
            sendEmail({
                to: user.email,
                subject: `Return Request Received — Order #${order.orderNumber || order._id}`,
                html
            }).catch((err: unknown) => logger.error(`Return request email failed: ${err instanceof Error ? err.message : err}`));
        }

        return updatedOrder;
    }

    /**
     * Admin cancel order - allows admins to cancel any order
     */
    async adminCancelOrder(orderId: string, adminId: string, reason: string) {
        const order = await this.orderRepository.findById(orderId);
        if (!order) throw new AppError("Order not found", 404);

        // Check if order can be cancelled
        if (order.status === OrderStatus.DELIVERED) {
            throw new AppError("Cannot cancel delivered order. Use refund instead.", 400);
        }
        if (order.status === OrderStatus.CANCELLED) {
            throw new AppError("Order is already cancelled", 400);
        }

        // Restore stock for all items
        for (const item of order.items) {
            if (item.variant && item.variant._id) {
                await this.productVariantRepository.update(item.variant._id.toString(), { $inc: { stock: item.quantity } });
            } else {
                await this.productRepository.update(item.product.toString(), { $inc: { stock: item.quantity } });
            }
        }

        const cancellationReason = reason || 'Cancelled by admin';
        const newHistoryItem = {
            status: OrderStatus.CANCELLED,
            timestamp: new Date(),
            note: cancellationReason
        };

        const updatedOrder = await this.orderRepository.update(orderId, {
            status: OrderStatus.CANCELLED,
            isCancelled: true,
            cancelledAt: new Date(),
            cancellationReason: cancellationReason,
            statusHistory: [...order.statusHistory, newHistoryItem]
        });

        // Send cancellation email
        const user = await User.findById(order.userId);
        if (user?.email) {
            const html = `
                <h2>Order Cancelled</h2>
                <p>Hi ${user.name},</p>
                <p>Your order <strong>#${order.orderNumber || orderId}</strong> has been cancelled.</p>
                <p><strong>Reason:</strong> ${cancellationReason}</p>
                <p>If you have any questions, please contact our support team.</p>
                <p>Best regards,<br>DylanBiotech Team</p>
            `;
            sendEmail({
                to: user.email,
                subject: `Order Cancelled — #${order.orderNumber || orderId}`,
                html
            }).catch((err: unknown) => logger.error(`Cancel email failed: ${err instanceof Error ? err.message : err}`));
        }

        // Send SMS notification
        if (user?.phone) {
            await smsService.sendOrderStatusSMS(user.phone, order.orderNumber || orderId, 'Cancelled')
                .catch((err: unknown) => logger.error(`Cancel SMS failed: ${err instanceof Error ? err.message : err}`));
        }

        logger.info(`Order ${orderId} cancelled by admin ${adminId}. Reason: ${cancellationReason}`);
        return updatedOrder;
    }

    /**
     * Process refund for an order
     * Note: This records the refund in the system. Actual payment gateway refund must be done separately.
     */
    async processRefund(orderId: string, adminId: string, amount: number, reason: string) {
        const order = await this.orderRepository.findById(orderId);
        if (!order) throw new AppError("Order not found", 404);

        // Validate refund amount
        if (amount <= 0) throw new AppError("Refund amount must be greater than 0", 400);
        if (amount > order.total) throw new AppError("Refund amount cannot exceed order total", 400);

        // Check if order is eligible for refund
        if (order.status !== OrderStatus.DELIVERED && order.status !== OrderStatus.CANCELLED) {
            throw new AppError("Only delivered or cancelled orders can be refunded", 400);
        }

        // Check if already fully refunded
        const totalRefunded = order.refundInfo?.reduce((sum: number, refund: any) => sum + refund.amount, 0) || 0;
        if (totalRefunded >= order.total) {
            throw new AppError("Order has already been fully refunded", 400);
        }
        if (totalRefunded + amount > order.total) {
            throw new AppError(`Maximum refundable amount is ₹${(order.total - totalRefunded).toFixed(2)}`, 400);
        }

        // Create refund record
        const refundRecord = {
            amount,
            reason: reason || 'Refund processed',
            processedAt: new Date(),
            processedBy: adminId,
            status: 'processed' as const
        };

        const existingRefunds = order.refundInfo || [];
        const isFullyRefunded = (totalRefunded + amount) >= order.total;

        const updateData: any = {
            refundInfo: [...existingRefunds, refundRecord]
        };

        // Update order status if fully refunded
        if (isFullyRefunded) {
            updateData.status = OrderStatus.REFUNDED;
            const newHistoryItem = {
                status: OrderStatus.REFUNDED,
                timestamp: new Date(),
                note: `Order fully refunded. Amount: ₹${(totalRefunded + amount).toFixed(2)}`
            };
            updateData.statusHistory = [...order.statusHistory, newHistoryItem];
        }

        const updatedOrder = await this.orderRepository.update(orderId, updateData);

        // Send refund email
        const user = await User.findById(order.userId);
        if (user?.email) {
            const html = `
                <h2>Refund Processed</h2>
                <p>Hi ${user.name},</p>
                <p>A refund of <strong>₹${amount.toFixed(2)}</strong> has been processed for your order <strong>#${order.orderNumber || orderId}</strong>.</p>
                <p><strong>Reason:</strong> ${reason || 'Refund processed'}</p>
                <p>The refund will be credited to your original payment method within 5-7 business days.</p>
                <p>Best regards,<br>DylanBiotech Team</p>
            `;
            sendEmail({
                to: user.email,
                subject: `Refund Processed — Order #${order.orderNumber || orderId}`,
                html
            }).catch((err: unknown) => logger.error(`Refund email failed: ${err instanceof Error ? err.message : err}`));
        }

        // Send SMS notification
        if (user?.phone) {
            await smsService.sendRefundSMS(user.phone, order.orderNumber || orderId, amount)
                .catch((err: unknown) => logger.error(`Refund SMS failed: ${err instanceof Error ? err.message : err}`));
        }

        logger.info(`Refund of ₹${amount} processed for order ${orderId} by admin ${adminId}`);
        return updatedOrder;
    }
}

export const orderService = new OrderService();
