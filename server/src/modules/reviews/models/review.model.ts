import mongoose, { Schema, Document, Types } from 'mongoose';

export enum ReviewStatus {
    PENDING = 'Pending',
    APPROVED = 'Approved',
    REJECTED = 'Rejected'
}

export interface IReview extends Document {
    user: Types.ObjectId;
    product: Types.ObjectId;
    rating: number; // 1-5
    comment?: string;
    images?: string[];
    status: ReviewStatus;
    isVerifiedPurchase: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const reviewSchema = new Schema<IReview>({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, maxlength: 1000 },
    images: [{ type: String }],
    status: {
        type: String,
        enum: Object.values(ReviewStatus),
        default: ReviewStatus.PENDING
    },
    isVerifiedPurchase: { type: Boolean, default: false }
}, {
    timestamps: true
});

// One review per user per product
reviewSchema.index({ user: 1, product: 1 }, { unique: true });

export default mongoose.model<IReview>('Review', reviewSchema);
