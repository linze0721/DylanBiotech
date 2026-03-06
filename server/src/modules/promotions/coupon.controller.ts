
import { Request, Response } from 'express';
import { CouponService } from './coupon.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { AppError } from '../core/errors/AppError';

const couponService = new CouponService();

export const createCoupon = catchAsync(async (req: Request, res: Response) => {
    const coupon = await couponService.createCoupon(req.body as any);
    res.status(201).json(ApiResponse.created('Coupon created successfully', coupon));
});

export const getCoupons = catchAsync(async (req: Request, res: Response) => {
    const page = parseInt((req.query.page as string)) || 1;
    const limit = parseInt((req.query.limit as string)) || 10;
    const search = (req.query.search as string);

    // Remove pagination and search from the filter query
    const filterQuery = { ...req.query };
    delete filterQuery.page;
    delete filterQuery.limit;
    delete filterQuery.search;

    const result = await couponService.getCoupons(filterQuery, page, limit, search);

    res.status(200).json(ApiResponse.success('Coupons fetched successfully', result));
});

export const getCouponById = catchAsync(async (req: Request, res: Response) => {
    const coupon = await couponService.getCouponById(req.params.id as string);
    if (!coupon) {
        throw new AppError('Coupon not found', 404);
    }
    res.status(200).json(ApiResponse.success('Coupon fetched successfully', coupon));
});

export const updateCoupon = catchAsync(async (req: Request, res: Response) => {
    const coupon = await couponService.updateCoupon(req.params.id as string, req.body as any);
    if (!coupon) {
        throw new AppError('Coupon not found', 404);
    }
    res.status(200).json(ApiResponse.success('Coupon updated successfully', coupon));
});

export const deleteCoupon = catchAsync(async (req: Request, res: Response) => {
    const coupon = await couponService.deleteCoupon(req.params.id as string);
    if (!coupon) {
        throw new AppError('Coupon not found', 404);
    }
    res.status(200).json(ApiResponse.success('Coupon deleted successfully'));
});

export const validateCoupon = catchAsync(async (req: Request, res: Response) => {
    const { code, amount } = req.body;

    const result = await couponService.validateCoupon(code, Number(amount));
    if (!result.isValid) {
        // Returning 400 for invalid coupon with message
        res.status(400).json(new ApiResponse(400, result.message || 'Invalid coupon', result));
        return;
    }
    res.status(200).json(ApiResponse.success('Coupon is valid', result));
});

export const deleteManyCoupons = catchAsync(async (req: Request, res: Response) => {
    const { ids } = req.body;
    const result = await couponService.deleteManyCoupons(ids);
    res.status(200).json(ApiResponse.success(`Successfully deleted ${result.deletedCount} coupons`));
});
