import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Create a Razorpay checkout order */
export const createCheckoutOrder = async (amount: number) => {
    const response = await axiosClient.post(API_ENDPOINTS.PAYMENT.CHECKOUT, { amount });
    return response.data;
};

/** Verify Razorpay payment signature */
export const verifyPayment = async (data: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}) => {
    const response = await axiosClient.post(API_ENDPOINTS.PAYMENT.VERIFY, data);
    return response.data;
};
