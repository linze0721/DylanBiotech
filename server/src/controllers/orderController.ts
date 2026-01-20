// src/controllers/orderController.ts
import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import Order, { OrderStatus, IOrder, ReturnStatus, PaymentMethod, PaymentStatus } from "../models/OrderModel";
import Product from "../models/ProductModel";
import Address from "../models/AddressModel";
import { CouponService } from "../modules/promotions/services/couponService";
import { emailService } from "../services/EmailService";

/**
 * @desc    Create new order from cart
 * @route   POST /api/orders
 * @access  Private
 */
export const createOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const { items, addressId, paymentMethod, orderNotes, paymentStatus, transactionId } = req.body;

    // Validation
    if (!items || items.length === 0) {
        res.status(400);
        throw new Error("No order items provided");
    }

    // Verify products and calculate pricing
    const orderItems = [];
    let subtotal = 0;
    let requiresShipping = false;

    for (const item of items) {
        const product = await Product.findById(item.productId);
        if (!product) {
            res.status(404);
            throw new Error(`Product not found: ${item.productId}`);
        }

        // Check if shipping is required (default to physical if type is missing)
        if (product.productType === 'physical' || !product.productType) {
            requiresShipping = true;
        }

        let price: number;
        let stock: number;
        let variantInfo = undefined;

        if (item.variantId) {
            const variant = product.variants?.find(
                (v) => v._id?.toString() === item.variantId
            );
            if (!variant) {
                res.status(404);
                throw new Error(`Variant not found: ${item.variantId}`);
            }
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

        // Check stock availability
        if (stock < item.quantity) {
            res.status(400);
            throw new Error(`Insufficient stock for ${product.name}`);
        }

        // Add to order items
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
            const variant = product.variants?.find(
                (v) => v._id?.toString() === item.variantId
            );
            if (variant) {
                variant.stock -= item.quantity;
            }
        } else {
            product.stock -= item.quantity;
        }

        await product.save();
    }

    // Address Handling
    let shippingAddressData = undefined;

    if (requiresShipping) {
        if (!addressId) {
            res.status(400);
            throw new Error("Shipping address is required for physical products");
        }
        const address = await Address.findOne({ _id: addressId, userId });
        if (!address) {
            res.status(404);
            throw new Error("Address not found");
        }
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
        // Optional: Save address if provided even for digital items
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

    // Calculate pricing
    const TAX_RATE = 0.18;
    const shippingCost = requiresShipping ? (subtotal > 500 ? 0 : 50) : 0;
    const tax = subtotal * TAX_RATE;
    let total = subtotal + tax + shippingCost;
    let discount = 0;
    let couponInfo = undefined;

    // Apply coupon if provided
    if (req.body.couponCode) {
        try {
            const couponResult = await CouponService.validateCoupon(req.body.couponCode, subtotal);
            if (couponResult.isValid && couponResult.discount) {
                discount = couponResult.discount;
                total -= discount;
                couponInfo = {
                    code: req.body.couponCode,
                    discountAmount: discount
                };
            }
        } catch (error) {
            // If coupon is invalid, we just ignore it or could throw error
            console.error('Coupon validation failed:', error);
        }
    }

    // Create order
    let order;
    try {
        console.log('Creating order with payload:', JSON.stringify({
            userId,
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
                status: paymentMethod === PaymentMethod.COD ? PaymentStatus.PENDING : PaymentStatus.PENDING
            },
            orderNotes
        }, null, 2));

        order = await Order.create({
            userId,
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
    } catch (error: any) {
        console.error('Order Creation Failed:', error);
        res.status(500).json({
            success: false,
            message: 'Order creation failed',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
            validation: error.errors
        });
        return;
    }

    // Increment coupon usage
    if (couponInfo) {
        try {
            await CouponService.incrementUsage(couponInfo.code);
        } catch (error) {
            console.error('Failed to increment coupon usage:', error);
        }
    }

    // Send Order Confirmation Email (Async - don't block response)
    const userEmail = (req as any).user.email;
    if (userEmail) {
        // Enriched order object for template (adding userName if available from req)
        const emailOrder = {
            ...order.toObject(),
            currUserName: (req as any).user.name
        };
        emailService.sendOrderConfirmation(emailOrder, userEmail).catch(err => console.error("Email send failed", err));
    }

    res.status(201).json({
        success: true,
        order
    });
});

/**
 * @desc    Get user's orders
 * @route   GET /api/orders
 * @access  Private
 */
export const getMyOrders = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const orders = await Order.find({ userId })
        .populate('items.product')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Order.countDocuments({ userId });

    res.json({
        success: true,
        orders,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        }
    });
});

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const order = await Order.findOne({ _id: req.params.id, userId }).populate('items.product');

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }

    res.json({
        success: true,
        order
    });
});

/**
 * @desc    Cancel order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
export const cancelOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const { reason } = req.body;

    const order = await Order.findOne({ _id: req.params.id, userId });

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }

    // Check if order can be cancelled
    if (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELLED) {
        res.status(400);
        throw new Error(`Cannot cancel order with status: ${order.status}`);
    }

    // Restore stock
    for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product) {
            if (item.variant) {
                const variant = product.variants?.find(
                    (v) => v._id?.toString() === item.variant?._id.toString()
                );
                if (variant) {
                    variant.stock += item.quantity;
                }
            } else {
                product.stock += item.quantity;
            }
            await product.save();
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

    await order.save();

    res.json({
        success: true,
        message: "Order cancelled successfully",
        order
    });
});

/**
 * @desc    Update order status (Admin only)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
export const updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    const { status, trackingNumber, note } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }

    // Validate status transition
    const validStatuses = Object.values(OrderStatus);
    if (!validStatuses.includes(status)) {
        res.status(400);
        throw new Error("Invalid order status");
    }

    order.status = status;

    if (trackingNumber) {
        order.trackingNumber = trackingNumber;
    }

    if (status === OrderStatus.DELIVERED) {
        order.deliveredAt = new Date();
    }

    order.statusHistory.push({
        status,
        timestamp: new Date(),
        note: note || `Status updated to ${status}`
    });

    await order.save();

    res.json({
        success: true,
        message: "Order status updated successfully",
        order
    });
});

/**
 * @desc    Get all orders (Admin only)
 * @route   GET /api/orders/admin/all
 * @access  Private/Admin
 */
export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const skip = (page - 1) * limit;

    const filter: any = {};
    if (status) {
        filter.status = status;
    }

    const orders = await Order.find(filter)
        .populate('userId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Order.countDocuments(filter);

    res.json({
        success: true,
        orders,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        }
    });
});

/**
 * @desc    Get order by ID (Admin only)
 * @route   GET /api/orders/admin/:id
 * @access  Private/Admin
 */
export const getAdminOrderById = asyncHandler(async (req: Request, res: Response) => {
    const order = await Order.findById(req.params.id)
        .populate('userId', 'name email')
        .populate('items.product');

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }

    res.json({
        success: true,
        order
    });
});

/**
 * @desc    Update order return status (Admin only)
 * @route   PUT /api/orders/:id/return
 * @access  Private/Admin
 */
export const updateReturnStatus = asyncHandler(async (req: Request, res: Response) => {
    const { status, adminNote } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }

    if (!order.returnInfo) {
        order.returnInfo = { status: status, processedAt: new Date() };
    } else {
        order.returnInfo.status = status;
        order.returnInfo.processedAt = new Date();
    }

    if (adminNote) {
        order.returnInfo.adminNote = adminNote;
    }

    await order.save();

    res.json({
        success: true,
        message: "Return status updated",
        order
    });
});

/**
 * @desc    Update tracking info (Admin only)
 * @route   PUT /api/orders/:id/tracking
 * @access  Private/Admin
 */
export const updateTrackingInfo = asyncHandler(async (req: Request, res: Response) => {
    const { carrier, trackingNumber, trackingUrl } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }

    order.trackingInfo = {
        carrier,
        trackingNumber,
        trackingUrl,
        shippedAt: order.trackingInfo?.shippedAt || new Date()
    };

    // Also update main tracking number field for backward compatibility or ease of access
    order.trackingNumber = trackingNumber;

    if (order.status !== OrderStatus.SHIPPED && order.status !== OrderStatus.DELIVERED) {
        order.status = OrderStatus.SHIPPED;
        order.statusHistory.push({
            status: OrderStatus.SHIPPED,
            timestamp: new Date(),
            note: `Shipped via ${carrier}. Tracking: ${trackingNumber}`
        });
    }

    await order.save();

    res.json({
        success: true,
        message: "Tracking info updated",
        order
    });
});

/**
 * @desc    Request a return for an order
 * @route   POST /api/orders/:id/return-request
 * @access  Private
 */
export const requestReturn = asyncHandler(async (req: Request, res: Response) => {
    const { reason, comment } = req.body;
    const userId = (req as any).user._id;

    const order = await Order.findOne({ _id: req.params.id, userId });

    if (!order) {
        res.status(404);
        throw new Error("Order not found");
    }

    if (order.status !== OrderStatus.DELIVERED) {
        res.status(400);
        throw new Error("Only delivered orders can be returned");
    }

    if (order.returnInfo?.status) {
        res.status(400);
        throw new Error("Return already requested for this order");
    }

    order.returnInfo = {
        status: ReturnStatus.REQUESTED,
        reason,
        reasonNote: comment,
        requestedAt: new Date(),
        processedAt: undefined,
        adminNote: undefined
    };

    await order.save();

    res.json({
        success: true,
        message: "Return requested successfully",
        order
    });
});
