import express from 'express';
import * as couponController from '../controllers/couponController';
// Assuming you have an auth middleware, if not, we'll skip it for now or find it
// import { protect, admin } from '../../../middleware/authMiddleware'; 
import {
    createCoupon,
    getCoupons,
    getCouponById,
    updateCoupon,
    deleteCoupon,
    validateCoupon,
} from '../controllers/couponController';
import { protect, isAdmin } from '../../../middleware/authMiddleware';

const router = express.Router();

// Public route (for checkout)
router.post('/validate', validateCoupon);

// Admin routes
router.use(protect, isAdmin);
router.route('/')
    .post(createCoupon)
    .get(getCoupons);

router.route('/:id')
    .get(getCouponById)
    .put(updateCoupon)
    .delete(deleteCoupon);

export default router;
