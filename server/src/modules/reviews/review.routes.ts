import express from 'express';
import {
    createReview,
    getProductReviews,
    getAllReviewsAdmin,
    updateReviewStatus,
    deleteReview
} from './review.controller';
import { protect, isAdmin } from '../auth/auth.middleware';
import { validate } from '../core/middleware/validation.middleware';
import { cache, clearCache } from '../core/middleware/cache.middleware';
import {
    createReviewSchema,
    getProductReviewsSchema,
    getAllReviewsAdminSchema,
    updateReviewStatusSchema,
    deleteReviewSchema,
} from './review.validation';

const router = express.Router();

// Public / User
router.post('/', protect, validate(createReviewSchema), clearCache('/api/v1/reviews'), createReview);
router.get('/product/:productId', cache(300), validate(getProductReviewsSchema), getProductReviews);

// Admin
router.get('/admin/all', protect, isAdmin, validate(getAllReviewsAdminSchema), getAllReviewsAdmin);
router.patch('/:id/status', protect, isAdmin, validate(updateReviewStatusSchema), clearCache('/api/v1/reviews'), updateReviewStatus);
router.delete('/:id', protect, isAdmin, validate(deleteReviewSchema), clearCache('/api/v1/reviews'), deleteReview);

export default router;
