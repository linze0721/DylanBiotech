import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Validate a coupon code against an amount */
export const validateCoupon = async (code: string, amount: number) => {
    const response = await axiosClient.post(API_ENDPOINTS.COUPONS.VALIDATE, { code, amount });
    return response.data;
};

/** Get a list of active coupons available for the current user */
export const getActiveCoupons = async () => {
    const response = await axiosClient.get(API_ENDPOINTS.COUPONS.ACTIVE);
    return response.data;
};

/** Check if the current user is eligible for a specific coupon */
export const checkCouponEligibility = async (code: string) => {
    const response = await axiosClient.get(API_ENDPOINTS.COUPONS.ELIGIBILITY(code));
    return response.data;
};
