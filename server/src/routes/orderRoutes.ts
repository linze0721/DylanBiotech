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
    requestReturn
} from '../controllers/orderController';
import { protect, isAdmin } from '../middleware/authMiddleware';

const router = express.Router();

// User routes (protected)
router.post('/', protect, createOrder);
router.get('/', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.put('/:id/cancel', protect, cancelOrder);
router.post('/:id/return-request', protect, requestReturn);

// Admin routes
router.get('/admin/all', protect, isAdmin, getAllOrders);
router.get('/admin/:id', protect, isAdmin, getAdminOrderById);
router.put('/:id/status', protect, isAdmin, updateOrderStatus);
router.put('/:id/return', protect, isAdmin, updateReturnStatus);
router.put('/:id/tracking', protect, isAdmin, updateTrackingInfo);

export default router;
