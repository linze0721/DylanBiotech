
import { BaseRepository } from "../core/repository/base.repository";
import Coupon, { ICoupon } from "./coupon.model";
import { FilterQuery } from "mongoose";

export class CouponRepository extends BaseRepository<ICoupon> {
    constructor() {
        super(Coupon);
    }

    async findByCode(code: string): Promise<ICoupon | null> {
        return await this.model.findOne({ code: code.toUpperCase() });
    }

    async incrementUsage(code: string): Promise<void> {
        await this.model.findOneAndUpdate(
            { code: code.toUpperCase() },
            { $inc: { usedCount: 1 } }
        );
    }

    async findAllWithFilters(
        filter: FilterQuery<ICoupon>,
        page: number,
        limit: number
    ): Promise<{ coupons: ICoupon[]; total: number }> {
        const skip = (page - 1) * limit;

        const coupons = await this.model.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean() as any;

        const total = await this.model.countDocuments(filter);
        return { coupons: coupons as ICoupon[], total };
    }

    async deleteMany(ids: string[]): Promise<{ deletedCount: number }> {
        const result = await this.model.deleteMany({ _id: { $in: ids } });
        return { deletedCount: result.deletedCount };
    }
}
