import Coupon, { ICoupon, CouponType } from '../models/Coupon';

export class CouponService {
    /**
     * Create a new coupon
     */
    static async createCoupon(data: Partial<ICoupon>): Promise<ICoupon> {
        const existingCoupon = await Coupon.findOne({ code: data.code });
        if (existingCoupon) {
            throw new Error('Coupon code already exists');
        }
        return await Coupon.create(data);
    }

    /**
     * Get all coupons with pagination and filtering
     */
    static async getCoupons(query: any = {}, page: number = 1, limit: number = 10, search?: string) {
        const skip = (page - 1) * limit;

        let filter: any = { ...query };
        if (search) {
            filter.$or = [
                { code: { $regex: search, $options: 'i' } },
                // Add other fields to search if needed
            ];
        }

        const [coupons, total] = await Promise.all([
            Coupon.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Coupon.countDocuments(filter)
        ]);

        return {
            coupons,
            total,
            pages: Math.ceil(total / limit),
            page
        };
    }
    /**
     * Get a single coupon by ID
     */
    static async getCouponById(id: string): Promise<ICoupon | null> {
        return await Coupon.findById(id);
    }

    /**
     * Update a coupon
     */
    static async updateCoupon(id: string, data: Partial<ICoupon>): Promise<ICoupon | null> {
        return await Coupon.findByIdAndUpdate(id, data, { new: true });
    }

    /**
     * Delete a coupon
     */
    static async deleteCoupon(id: string): Promise<ICoupon | null> {
        return await Coupon.findByIdAndDelete(id);
    }

    /**
     * Validate a coupon code for a specific purchase amount
     */
    static async validateCoupon(code: string, purchaseAmount: number): Promise<{ isValid: boolean; discount: number; message?: string; coupon?: ICoupon }> {
        const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });

        if (!coupon) {
            return { isValid: false, discount: 0, message: 'Invalid coupon code' };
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

    /**
     * Increment usage count (call this after successful order placement)
     */
    static async incrementUsage(code: string): Promise<void> {
        await Coupon.findOneAndUpdate(
            { code: code.toUpperCase() },
            { $inc: { usedCount: 1 } }
        );
    }
}
