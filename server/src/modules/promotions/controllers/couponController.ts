import { Request, Response } from 'express';
import { CouponService } from '../services/couponService';

export const createCoupon = async (req: Request, res: Response) => {
    try {
        const coupon = await CouponService.createCoupon(req.body);
        res.status(201).json(coupon);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const getCoupons = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const search = req.query.search as string;
        const result = await CouponService.getCoupons({}, page, limit, search);
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getCouponById = async (req: Request, res: Response) => {
    try {
        const coupon = await CouponService.getCouponById(req.params.id);
        if (!coupon) {
            res.status(404).json({ message: 'Coupon not found' });
            return;
        }
        res.json(coupon);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCoupon = async (req: Request, res: Response) => {
    try {
        const coupon = await CouponService.updateCoupon(req.params.id, req.body);
        if (!coupon) {
            res.status(404).json({ message: 'Coupon not found' });
            return;
        }
        res.json(coupon);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const deleteCoupon = async (req: Request, res: Response) => {
    try {
        const coupon = await CouponService.deleteCoupon(req.params.id);
        if (!coupon) {
            res.status(404).json({ message: 'Coupon not found' });
            return;
        }
        res.json({ message: 'Coupon deleted successfully' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const validateCoupon = async (req: Request, res: Response) => {
    try {
        const { code, amount } = req.body;
        if (!code || amount === undefined) {
            res.status(400).json({ message: 'Code and amount are required' });
            return;
        }

        const result = await CouponService.validateCoupon(code, Number(amount));
        if (!result.isValid) {
            res.status(400).json(result);
            return;
        }
        res.json(result);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
