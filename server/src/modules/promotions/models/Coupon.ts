import mongoose, { Schema, Document } from 'mongoose';

export enum CouponType {
    PERCENTAGE = 'PERCENTAGE',
    FIXED_AMOUNT = 'FIXED_AMOUNT',
}

export interface ICoupon extends Document {
    code: string;
    type: CouponType;
    value: number;
    minPurchaseAmount?: number;
    maxDiscountAmount?: number;
    startDate: Date;
    endDate: Date;
    usageLimit?: number;
    usedCount: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const CouponSchema: Schema = new Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },
        type: {
            type: String,
            enum: Object.values(CouponType),
            required: true,
        },
        value: {
            type: Number,
            required: true,
            min: 0,
        },
        minPurchaseAmount: {
            type: Number,
            min: 0,
            default: 0,
        },
        maxDiscountAmount: {
            type: Number,
            min: 0,
        },
        startDate: {
            type: Date,
            required: true,
        },
        endDate: {
            type: Date,
            required: true,
        },
        usageLimit: {
            type: Number,
            min: 0,
        },
        usedCount: {
            type: Number,
            default: 0,
            min: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

// Index for faster lookup
CouponSchema.index({ code: 1 });
CouponSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

export default mongoose.model<ICoupon>('Coupon', CouponSchema);
