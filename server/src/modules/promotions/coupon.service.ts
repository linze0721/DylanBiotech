
import { CouponRepository } from "./coupon.repository";
import { ICoupon, CouponType } from "./coupon.model";
import { AppError } from "../core/errors/AppError";

export class CouponService {
    private couponRepository: CouponRepository;

    constructor() {
        this.couponRepository = new CouponRepository();
    }

    async createCoupon(data: Partial<ICoupon>): Promise<ICoupon> {
        const existingCoupon = await this.couponRepository.findByCode(data.code || '');
        if (existingCoupon) {
            throw new AppError('Coupon code already exists', 400);
        }
        return await this.couponRepository.create(data);
    }

    async getCoupons(query: any = {}, page: number = 1, limit: number = 10, search?: string) {
        let filter: any = { ...query };
        if (search) {
            filter.$or = [
                { code: { $regex: search, $options: 'i' } },
            ];
        }

        const result = await this.couponRepository.findAllWithFilters(filter, page, limit);

        return {
            coupons: result.coupons,
            total: result.total,
            pages: Math.ceil(result.total / limit),
            page
        };
    }

    async getCouponById(id: string): Promise<ICoupon | null> {
        return await this.couponRepository.findById(id);
    }

    async updateCoupon(id: string, data: Partial<ICoupon>): Promise<ICoupon | null> {
        return await this.couponRepository.update(id, data);
    }

    async deleteCoupon(id: string): Promise<ICoupon | null> {
        return await this.couponRepository.delete(id);
    }

    async deleteManyCoupons(ids: string[]): Promise<{ deletedCount: number }> {
        return await this.couponRepository.deleteMany(ids);
    }

    async validateCoupon(code: string, purchaseAmount: number): Promise<{ isValid: boolean; discount: number; message?: string; coupon?: ICoupon }> {
        const coupon = await this.couponRepository.findByCode(code);

        // Check if active
        if (!coupon || !coupon.isActive) {
            return { isValid: false, discount: 0, message: 'Invalid or inactive coupon code' };
        }

        const now = new Date();
        if (now < coupon.startDate || now > coupon.endDate) {
            return { isValid: false, discount: 0, message: 'Coupon is expired or not yet active' };
        }

        if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
            return { isValid: false, discount: 0, message: 'Coupon usage limit reached' };
        }

        if (coupon.minPurchaseAmount && purchaseAmount < coupon.minPurchaseAmount) {
            return { isValid: false, discount: 0, message: `Minimum purchase amount of ${coupon.minPurchaseAmount} required` };
        }

        let discount = 0;
        if (coupon.type === CouponType.PERCENTAGE) {
            discount = (purchaseAmount * coupon.value) / 100;
            if (coupon.maxDiscountAmount && discount > coupon.maxDiscountAmount) {
                discount = coupon.maxDiscountAmount;
            }
        } else if (coupon.type === CouponType.FIXED_AMOUNT) {
            discount = coupon.value;
        }

        // Ensure discount doesn't exceed purchase amount
        discount = Math.min(discount, purchaseAmount);

        return { isValid: true, discount, coupon };
    }

    async incrementUsage(code: string): Promise<void> {
        await this.couponRepository.incrementUsage(code);
    }
}
