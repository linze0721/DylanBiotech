import express from 'express';
import {
    createReview,
    getProductReviews,
    getAllReviewsAdmin,
    updateReviewStatus,
    deleteReview
} from '../controllers/reviewController';
import { protect, isAdmin } from '../middleware/authMiddleware';

const router = express.Router();

// Public / User
router.post('/', protect, createReview);
router.get('/product/:productId', getProductReviews);

// Admin
router.get('/admin/all', protect, isAdmin, getAllReviewsAdmin);
router.patch('/:id/status', protect, isAdmin, updateReviewStatus);
router.delete('/:id', protect, isAdmin, deleteReview);

export default router;
