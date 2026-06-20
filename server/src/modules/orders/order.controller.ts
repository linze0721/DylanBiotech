// src/controllers/orderController.ts
import { Request, Response } from "express";
import { orderService } from "./order.service";
import { catchAsync } from "../core/utils/catchAsync";
import { ApiResponse } from "../core/utils/response.util";

/**
 * @desc    Create new order from cart
 * @route   POST /api/orders
 * @access  Private
 */
export const createOrder = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const userEmail = (req as any).user.email;
    const userName = (req as any).user.name;
    const orderData = req.body;

    const order = await orderService.createOrder(userId, userEmail, userName, orderData);

    res.status(201).json(ApiResponse.created("Order created successfully", order));
});

/**
 * @desc    Get user's orders
 * @route   GET /api/orders
 * @access  Private
 */
export const getMyOrders = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const page = parseInt((req.query.page as string)) || 1;
    const limit = parseInt((req.query.limit as string)) || 10;

    const { orders, total } = await orderService.getMyOrders(userId, page, limit);

    res.json(ApiResponse.success("Orders retrieved successfully", {
        orders,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        }
    }));
});

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
export const getOrderById = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const order = await orderService.getOrderById(req.params.id as string, userId);
    res.json(ApiResponse.success("Order retrieved successfully", { order }));
});

/**
 * @desc    Cancel order
 * @route   PUT /api/orders/:id/cancel
 * @access  Private
 */
export const cancelOrder = catchAsync(async (req: Request, res: Response) => {
    const userId = (req as any).user._id;
    const { reason } = req.body;

    const order = await orderService.cancelOrder(req.params.id as string, userId, reason);

    res.json(ApiResponse.success("Order cancelled successfully", { order }));
});

/**
 * @desc    Update order status (Admin only)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin
 */
export const updateOrderStatus = catchAsync(async (req: Request, res: Response) => {
    const { status, trackingNumber, note } = req.body;

    const order = await orderService.updateOrderStatus(req.params.id as string, status, trackingNumber, note);
    res.json(ApiResponse.success("Order status updated successfully", { order }));
});

/**
 * @desc    Get all orders (Admin only)
 * @route   GET /api/orders/admin/all
 * @access  Private/Admin
 */
export const getAllOrders = catchAsync(async (req: Request, res: Response) => {
    const page = parseInt((req.query.page as string)) || 1;
    const limit = parseInt((req.query.limit as string)) || 10;
    const status = (req.query.status as string);

    const { orders, total } = await orderService.getAllOrders(page, limit, status);

    res.json(ApiResponse.success("All orders retrieved successfully", {
        orders,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        }
    }));
});

/**
 * @desc    Get order by ID (Admin only)
 * @route   GET /api/orders/admin/:id
 * @access  Private/Admin
 */
export const getAdminOrderById = catchAsync(async (req: Request, res: Response) => {
    const order = await orderService.getAdminOrderById(req.params.id as string);
    res.json(ApiResponse.success("Order details retrieved successfully", { order }));
});

/**
 * @desc    Update order return status (Admin only)
 * @route   PUT /api/orders/:id/return
 * @access  Private/Admin
 */
export const updateReturnStatus = catchAsync(async (req: Request, res: Response) => {
    const { status, adminNote } = req.body;

    const order = await orderService.updateReturnStatus(req.params.id as string, status, adminNote);
    res.json(ApiResponse.success("Return status updated successfully", { order }));
});

/**
 * @desc    Update tracking info (Admin only)
 * @route   PUT /api/orders/:id/tracking
 * @access  Private/Admin
 */
export const updateTrackingInfo = catchAsync(async (req: Request, res: Response) => {
    const { carrier, trackingNumber, trackingUrl } = req.body;
    const order = await orderService.updateTrackingInfo(req.params.id as string, carrier, trackingNumber, trackingUrl);
    res.json(ApiResponse.success("Tracking info updated successfully", { order }));
});

/**
 * @desc    Request a return for an order
 * @route   POST /api/orders/:id/return-request
 * @access  Private
 */
export const requestReturn = catchAsync(async (req: Request, res: Response) => {
    const { reason, comment } = req.body;
    const userId = (req as any).user._id;

    const order = await orderService.requestReturn(req.params.id as string, userId, reason, comment);
    res.json(ApiResponse.success("Return requested successfully", { order }));
});
