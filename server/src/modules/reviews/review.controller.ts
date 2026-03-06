import { Request, Response } from 'express';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { ReviewService } from './review.service';
import { AppError } from '../core/errors/AppError';

const reviewService = new ReviewService();

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private
export const createReview = catchAsync(async (req: Request, res: Response) => {
    const userId = req.user?._id;
    if (!userId) throw new AppError('User not authorized', 401);

    const review = await reviewService.createReview(userId.toString(), req.body as any);
    res.status(201).json(ApiResponse.created('Review created successfully', review));
});

// @desc    Get reviews for a product (Approved only)
// @route   GET /api/reviews/product/:productId
// @access  Public
export const getProductReviews = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.params;
    const reviews = await reviewService.getProductReviews(productId as string);
    res.status(200).json(ApiResponse.success('Reviews fetched successfully', reviews));
});

// @desc    Get all reviews (Admin)
// @route   GET /api/reviews/admin/all
// @access  Private/Admin
export const getAllReviewsAdmin = catchAsync(async (req: Request, res: Response) => {
    const { status, page = 1, limit = 20 } = req.query;

    const query: any = {};
    if (status) query.status = status;

    const result = await reviewService.getAllReviewsAdmin(query, Number(page), Number(limit));

    res.status(200).json(ApiResponse.success('All reviews fetched successfully', {
        reviews: result.reviews,
        page: Number(page),
        pages: Math.ceil(result.total / Number(limit)),
        total: result.total
    }));
});

// @desc    Update review status (Admin)
// @route   PATCH /api/reviews/:id/status
// @access  Private/Admin
export const updateReviewStatus = catchAsync(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    const review = await reviewService.updateReviewStatus(id as string, status);
    res.status(200).json(ApiResponse.success('Review status updated successfully', review));
});

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private/Admin
export const deleteReview = catchAsync(async (req: Request, res: Response) => {
    await reviewService.deleteReview(req.params.id as string);
    res.status(200).json(ApiResponse.success('Review removed successfully'));
});

