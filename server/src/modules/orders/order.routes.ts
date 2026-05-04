// src/routes/orderRoutes.ts
import express from 'express';
import {
    createOrder,
    getMyOrders,
    getOrderById,
    cancelOrder,
    updateOrderStatus,
    getAllOrders,
    getAdminOrderById,
    updateReturnStatus,
    updateTrackingInfo,
    requestReturn,
    adminCancelOrder,
    processRefund
} from './order.controller';
import { protect, isAdmin } from '../auth/auth.middleware';
import { validate } from '../core/middleware/validation.middleware';
import {
    createOrderSchema,
    getMyOrdersSchema,
    getOrderByIdSchema,
    cancelOrderSchema,
    requestReturnSchema,
    getAllOrdersSchema,
    getAdminOrderByIdSchema,
    updateOrderStatusSchema,
    updateReturnStatusSchema,
    updateTrackingInfoSchema,
    adminCancelOrderSchema,
    processRefundSchema,
} from './order.validation';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Order management
 */

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *               - paymentMethod
 *               - shippingAddress
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: string
 *                     quantity:
 *                       type: number
 *               paymentMethod:
 *                 type: string
 *                 enum: [COD, Online]
 *     responses:
 *       201:
 *         description: Order created successfully
 */
router.post('/', protect, validate(createOrderSchema), createOrder);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get logged-in user's orders
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of orders
 */
router.get('/', protect, validate(getMyOrdersSchema), getMyOrders);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Get order by ID
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 *       404:
 *         description: Order not found
 */
router.get('/:id', protect, validate(getOrderByIdSchema), getOrderById);

/**
 * @swagger
 * /api/orders/{id}/cancel:
 *   put:
 *     summary: Cancel an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order cancelled
 */
router.put('/:id/cancel', protect, validate(cancelOrderSchema), cancelOrder);

/**
 * @swagger
 * /api/orders/{id}/return-request:
 *   post:
 *     summary: Request a return
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *               comment:
 *                 type: string
 *     responses:
 *       200:
 *         description: Return requested
 */
router.post('/:id/return-request', protect, validate(requestReturnSchema), requestReturn);

// Admin routes

/**
 * @swagger
 * /api/orders/admin/all:
 *   get:
 *     summary: Get all orders (Admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of all orders
 */
router.get('/admin/all', protect, isAdmin, validate(getAllOrdersSchema), getAllOrders);

/**
 * @swagger
 * /api/orders/admin/{id}:
 *   get:
 *     summary: Get order by ID (Admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 */
router.get('/admin/:id', protect, isAdmin, validate(getAdminOrderByIdSchema), getAdminOrderById);

/**
 * @swagger
 * /api/orders/{id}/status:
 *   put:
 *     summary: Update order status (Admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [Pending, Processing, Shipped, Delivered, Cancelled]
 *               trackingNumber:
 *                 type: string
 *               note:
 *                 type: string
 *     responses:
 *       200:
 *         description: Status updated
 */
router.put('/:id/status', protect, isAdmin, validate(updateOrderStatusSchema), updateOrderStatus);

/**
 * @swagger
 * /api/orders/{id}/return:
 *   put:
 *     summary: Update return status (Admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *               adminNote:
 *                 type: string
 *     responses:
 *       200:
 *         description: Return status updated
 */
router.put('/:id/return', protect, isAdmin, validate(updateReturnStatusSchema), updateReturnStatus);

/**
 * @swagger
 * /api/orders/{id}/tracking:
 *   put:
 *     summary: Update tracking info (Admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               carrier:
 *                 type: string
 *               trackingNumber:
 *                 type: string
 *               trackingUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Tracking info updated
 */
router.put('/:id/tracking', protect, isAdmin, validate(updateTrackingInfoSchema), updateTrackingInfo);

/**
 * @swagger
 * /api/orders/admin/{id}/cancel:
 *   put:
 *     summary: Cancel order (Admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order cancelled
 */
router.put('/admin/:id/cancel', protect, isAdmin, validate(adminCancelOrderSchema), adminCancelOrder);

/**
 * @swagger
 * /api/orders/admin/{id}/refund:
 *   post:
 *     summary: Process refund (Admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               reason:
 *                 type: string
 *     responses:
 *       200:
 *         description: Refund processed
 */
router.post('/admin/:id/refund', protect, isAdmin, validate(processRefundSchema), processRefund);

export default router;
