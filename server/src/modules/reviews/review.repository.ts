
import { BaseRepository } from "../core/repository/base.repository";
import Review, { IReview, ReviewStatus } from "./models/review.model";
import { FilterQuery, PipelineStage } from "mongoose";

export class ReviewRepository extends BaseRepository<IReview> {
    constructor() {
        super(Review);
    }

    async findByProduct(productId: string, status?: ReviewStatus): Promise<IReview[]> {
        const query: FilterQuery<IReview> = { product: productId };
        if (status) {
            query.status = status;
        }
        return await this.model.find(query)
            .populate('user', 'name avatar')
            .sort({ createdAt: -1 })
            .lean() as any;
    }

    async findByUserAndProduct(userId: string, productId: string): Promise<IReview | null> {
        return await this.model.findOne({ user: userId, product: productId });
    }

    async findAllWithFilters(
        filter: FilterQuery<IReview>,
        page: number,
        limit: number
    ): Promise<{ reviews: IReview[]; total: number }> {
        const skip = (page - 1) * limit;

        const reviews = await this.model.find(filter)
            .populate('user', 'name email')
            .populate('product', 'name image')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean() as any;

        const total = await this.model.countDocuments(filter);
        return { reviews: reviews as IReview[], total };
    }

    async getProductRatingStats(productId: string): Promise<{ avgRating: number; numReviews: number } | null> {
        const stats = await this.model.aggregate([
            { $match: { product: typeof productId === 'string' ? new (require('mongoose').Types.ObjectId)(productId) : productId, status: ReviewStatus.APPROVED } },
            {
                $group: {
                    _id: '$product',
                    avgRating: { $avg: '$rating' },
                    numReviews: { $sum: 1 }
                }
            }
        ]);

        if (stats.length > 0) {
            return {
                avgRating: stats[0].avgRating,
                numReviews: stats[0].numReviews
            };
        }
        return null;
    }
}
