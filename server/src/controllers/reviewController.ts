import { Request, Response } from 'express';
import Review, { ReviewStatus } from '../models/ReviewModel';
import Product from '../models/ProductModel';
import Order from '../models/OrderModel';

// @desc    Create a review
// @route   POST /api/reviews
// @access  Private
export const createReview = async (req: Request, res: Response) => {
    try {
        const { productId, rating, comment, images } = req.body;
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        // Check if product exists
        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Check if user already reviewed
        const existingReview = await Review.findOne({ user: userId, product: productId });
        if (existingReview) {
            return res.status(400).json({ message: 'You have already reviewed this product' });
        }

        // Check if verified purchase (User ordered & delivered)
        const order = await Order.findOne({
            userId,
            'items.product': productId,
            status: 'Delivered'
        });

        const isVerifiedPurchase = !!order;

        const review = await Review.create({
            user: userId,
            product: productId,
            rating,
            comment,
            images,
            isVerifiedPurchase,
            status: ReviewStatus.PENDING // Default to pending
        });

        res.status(201).json(review);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get reviews for a product (Approved only)
// @route   GET /api/reviews/product/:productId
// @access  Public
export const getProductReviews = async (req: Request, res: Response) => {
    try {
        const { productId } = req.params;
        const reviews = await Review.find({
            product: productId,
            status: ReviewStatus.APPROVED
        })
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 });

        res.status(200).json(reviews);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all reviews (Admin)
// @route   GET /api/reviews/admin/all
// @access  Private/Admin
export const getAllReviewsAdmin = async (req: Request, res: Response) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;

        const query: any = {};
        if (status) query.status = status;

        const reviews = await Review.find(query)
            .populate('user', 'name email')
            .populate('product', 'name image') // Populate product name and image
            .sort({ createdAt: -1 })
            .limit(Number(limit))
            .skip((Number(page) - 1) * Number(limit));

        const total = await Review.countDocuments(query);

        res.status(200).json({
            reviews,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            total
        });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update review status (Admin)
// @route   PATCH /api/reviews/:id/status
// @access  Private/Admin
export const updateReviewStatus = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // Approved / Rejected

        if (!Object.values(ReviewStatus).includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const review = await Review.findById(id);
        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        review.status = status;
        await review.save();

        // Recalculate Product Rating if Approved
        if (status === ReviewStatus.APPROVED) {
            await updateProductRating(review.product);
        }

        res.status(200).json(review);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

// Use this helper to recalculate product rating
const updateProductRating = async (productId: any) => {
    const stats = await Review.aggregate([
        { $match: { product: productId, status: ReviewStatus.APPROVED } },
        {
            $group: {
                _id: '$product',
                avgRating: { $avg: '$rating' },
                numReviews: { $sum: 1 }
            }
        }
    ]);

    if (stats.length > 0) {
        await Product.findByIdAndUpdate(productId, {
            rating: stats[0].avgRating,
            reviews: stats[0].numReviews
        });
    } else {
        await Product.findByIdAndUpdate(productId, {
            rating: 0,
            reviews: 0
        });
    }
};

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private/Admin
export const deleteReview = async (req: Request, res: Response) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ message: 'Review not found' });

        await review.deleteOne();

        // Update product stats
        if (review.status === ReviewStatus.APPROVED) {
            await updateProductRating(review.product);
        }

        res.status(200).json({ message: 'Review removed' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}
