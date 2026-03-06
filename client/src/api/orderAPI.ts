import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Fetch list of user's orders */
export const getMyOrders = async () => {
    const response = await axiosClient.get(API_ENDPOINTS.ORDERS.LIST);
    const data = response.data as any;
    return data.data || data;
};

/** Fetch single order by ID */
export const getOrderById = async (orderId: string) => {
    const response = await axiosClient.get(API_ENDPOINTS.ORDERS.BY_ID(orderId));
    const data = response.data as any;
    return data.data || data;
};

/** Submit a return request for an order */
export const requestReturn = async (orderId: string, data: { reason: string; comment?: string }) => {
    const response = await axiosClient.post(API_ENDPOINTS.ORDERS.RETURN_REQUEST(orderId), data);
    const resData = response.data as any;
    return resData.data || resData;
};

/** Create a new order */
export const createOrder = async (orderData: Record<string, unknown>) => {
    const response = await axiosClient.post(API_ENDPOINTS.ORDERS.LIST, orderData);
    const data = response.data as any;
    return data.data || data;
};
