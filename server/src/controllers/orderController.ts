// src/controllers/orderController.ts
import { Request, Response } from "express";
import asyncHandler from "express-async-handler";
import Order, { OrderStatus, IOrder } from "../models/OrderModel";
import Product from "../models/ProductModel";
import Address from "../models/AddressModel";
import { CouponService } from "../modules/promotions/services/couponService";

/**
 * @desc    Create new order from cart
 * @route   POST /api/orders
 * @access  Private
 */
export const createOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const { items, addressId, paymentMethod, orderNotes } = req.body;

    // Validation
    if (!items || items.length === 0) {
        res.status(400);
        throw new Error("No order items provided");
    }

    if (!addressId) {
        res.status(400);
        throw new Error("Shipping address is required");
    }

    // Get shipping address
    const address = await Address.findOne({ _id: addressId, userId });
    if (!address) {
        res.status(404);
        throw new Error("Address not found");
    }

    // Verify products and calculate pricing
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
        const product = await Product.findById(item.productId);
        if (!product) {
            res.status(404);
            throw new Error(`Product not found: ${item.productId}`);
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

    // Calculate pricing
    const TAX_RATE = 0.18;
    const shippingCost = subtotal > 500 ? 0 : 50;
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
    const order = await Order.create({
        userId,
        items: orderItems,
        shippingAddress: {
            name: address.name,
            phone: address.phone,
            street: address.street,
            landmark: address.landmark,
            city: address.city,
            state: address.state,
            zipCode: address.zipCode,
            country: address.country
        },
        subtotal,
        tax,
        taxRate: TAX_RATE,
        shippingCost,
        discount,
        coupon: couponInfo,
        total,
        paymentInfo: {
            method: paymentMethod || 'COD',
            status: paymentMethod === 'COD' ? 'Pending' : 'Pending'
        },
        orderNotes
    });

    // Increment coupon usage
    if (couponInfo) {
        try {
            await CouponService.incrementUsage(couponInfo.code);
        } catch (error) {
            console.error('Failed to increment coupon usage:', error);
        }
    }

    res.status(201).json({
        success: true,
        order: {
            _id: order._id,
            orderNumber: order.orderNumber,
            total: order.total,
            status: order.status
        }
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
    const order = await Order.findOne({ _id: req.params.id, userId });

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
