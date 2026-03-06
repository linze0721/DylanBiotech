import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Validate a coupon code against an amount */
export const validateCoupon = async (code: string, amount: number) => {
    const response = await axiosClient.post(API_ENDPOINTS.COUPONS.VALIDATE, { code, amount });
    const data = response.data as any;
    return data.data || data;
};
