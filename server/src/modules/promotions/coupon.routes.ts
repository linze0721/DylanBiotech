import express from 'express';
import {
    createCoupon,
    getCoupons,
    getCouponById,
    updateCoupon,
    deleteCoupon,
    deleteManyCoupons,
    validateCoupon,
} from './coupon.controller';
import { protect, isAdmin } from '../auth/auth.middleware';
import { validate } from '../core/middleware/validation.middleware';
import {
    validateCouponSchema,
    createCouponSchema,
    getCouponsSchema,
    couponByIdSchema,
    updateCouponSchema,
    bulkDeleteCouponsSchema,
} from './coupon.validation';

const router = express.Router();

// Public route (for checkout)
router.post('/validate', validate(validateCouponSchema), validateCoupon);

// Admin routes
router.use(protect, isAdmin);
router.route('/')
    .post(validate(createCouponSchema), createCoupon)
    .get(validate(getCouponsSchema), getCoupons);

router.post('/bulk-delete', validate(bulkDeleteCouponsSchema), deleteManyCoupons);

router.route('/:id')
    .get(validate(couponByIdSchema), getCouponById)
    .put(validate(updateCouponSchema), updateCoupon)
    .delete(validate(couponByIdSchema), deleteCoupon);

export default router;
