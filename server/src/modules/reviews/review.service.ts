
import { ReviewRepository } from "./review.repository";
import { ProductRepository } from "../products/product.repository";
import { OrderRepository } from "../orders/order.repository";
import { AppError } from "../core/errors/AppError";
import { ReviewStatus, IReview } from "./models/review.model";
import { OrderStatus } from "../orders/models/order.model";

export class ReviewService {
    private reviewRepository: ReviewRepository;
    private productRepository: ProductRepository;
    private orderRepository: OrderRepository;

    constructor() {
        this.reviewRepository = new ReviewRepository();
        this.productRepository = new ProductRepository();
        this.orderRepository = new OrderRepository();
    }

    async createReview(userId: string, reviewData: any): Promise<IReview> {
        // Handle both product (from Schema/Body) and productId (legacy/internal)
        const { productId, product: bodyProductId, rating, comment, images } = reviewData;
        const targetProductId = productId || bodyProductId;

        // Check if product exists
        const product = await this.productRepository.findById(targetProductId);
        if (!product) {
            throw new AppError("Product not found", 404);
        }

        // Check if user already reviewed
        const existingReview = await this.reviewRepository.findByUserAndProduct(userId, targetProductId);
        if (existingReview) {
            throw new AppError("You have already reviewed this product", 400);
        }

        // Check if verified purchase (User ordered & delivered)
        const deliveredOrder = await this.orderRepository.findOne({
            userId,
            'items.product': targetProductId,
            status: OrderStatus.DELIVERED
        });

        const isVerifiedPurchase = !!deliveredOrder;

        const review = await this.reviewRepository.create({
            user: userId as any,
            product: targetProductId as any,
            rating,
            comment,
            images,
            isVerifiedPurchase,
            status: ReviewStatus.PENDING
        });

        return review;
    }

    async getProductReviews(productId: string): Promise<IReview[]> {
        return await this.reviewRepository.findByProduct(productId, ReviewStatus.APPROVED);
    }

    async getAllReviewsAdmin(query: any, page: number, limit: number): Promise<{ reviews: IReview[]; total: number }> {
        return await this.reviewRepository.findAllWithFilters(query, page, limit);
    }

    async updateReviewStatus(reviewId: string, status: ReviewStatus): Promise<IReview> {
        const review = await this.reviewRepository.findById(reviewId);
        if (!review) {
            throw new AppError("Review not found", 404);
        }

        review.status = status;
        await review.save();

        // Recalculate Product Rating if Approved
        if (status === ReviewStatus.APPROVED) {
            await this.updateProductRating(review.product.toString());
        }

        return review;
    }

    async deleteReview(reviewId: string): Promise<void> {
        const review = await this.reviewRepository.findById(reviewId);
        if (!review) {
            throw new AppError("Review not found", 404);
        }

        await this.reviewRepository.delete(reviewId);

        if (review.status === ReviewStatus.APPROVED) {
            await this.updateProductRating(review.product.toString());
        }
    }

    private async updateProductRating(productId: string) {
        const stats = await this.reviewRepository.getProductRatingStats(productId);

        if (stats) {
            await this.productRepository.update(productId, {
                rating: stats.avgRating,
                reviews: stats.numReviews
            });
        } else {
            await this.productRepository.update(productId, {
                rating: 0,
                reviews: 0
            });
        }
    }
}
