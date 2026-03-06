import { apiFetch } from '../utils/apiFetch';

export interface Coupon {
    _id: string;
    code: string;
    type: 'PERCENTAGE' | 'FIXED_AMOUNT';
    value: number;
    minPurchaseAmount?: number;
    maxDiscountAmount?: number;
    startDate: string;
    endDate: string;
    usageLimit?: number;
    usedCount: number;
    isActive: boolean;
}

export interface CouponsResponse {
    coupons: Coupon[];
    pages: number;
    total: number;
    page: number;
}

export interface CreateCouponData {
    code: string;
    type: 'PERCENTAGE' | 'FIXED_AMOUNT';
    value: number;
    minPurchaseAmount?: number;
    maxDiscountAmount?: number;
    startDate: string;
    endDate: string;
    usageLimit?: number;
    isActive?: boolean;
}

export async function listCoupons(page: number = 1, limit: number = 10, search?: string): Promise<CouponsResponse> {
    const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search })
    });

    const response = await apiFetch<any>(`/coupons?${queryParams.toString()}`);

    if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch coupons');
    }

    // getCoupons controller returns { coupons, pages, total, page } in data
    return response.data;
}

export async function getCouponById(id: string): Promise<Coupon> {
    const response = await apiFetch<any>(`/coupons/${id}`);

    if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to fetch coupon');
    }

    return response.data;
}

export async function createCoupon(data: CreateCouponData): Promise<Coupon> {
    const response = await apiFetch<any>('/coupons', {
        method: 'POST',
        body: JSON.stringify(data)
    });

    if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to create coupon');
    }

    return response.data;
}

export async function updateCoupon(id: string, data: Partial<CreateCouponData>): Promise<Coupon> {
    const response = await apiFetch<any>(`/coupons/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });

    if (!response.success || !response.data) {
        throw new Error(response.message || 'Failed to update coupon');
    }

    return response.data;
}

export async function deleteCoupon(id: string): Promise<void> {
    const response = await apiFetch<any>(`/coupons/${id}`, {
        method: 'DELETE'
    });

    if (!response.success) { // DELETE might return 200 with success: true or 204
        throw new Error(response.message || 'Failed to delete coupon');
    }
}

export async function bulkDeleteCoupons(ids: string[]): Promise<void> {
    const response = await apiFetch<any>('/coupons/bulk-delete', {
        method: 'POST',
        body: JSON.stringify({ ids })
    });

    if (!response.success) {
        throw new Error(response.message || 'Failed to bulk delete coupons');
    }
}
