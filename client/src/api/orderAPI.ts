import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Fetch list of user's orders */
export const getMyOrders = async () => {
    const response = await axiosClient.get(API_ENDPOINTS.ORDERS.LIST);
    return response.data;
};

/** Fetch single order by ID */
export const getOrderById = async (orderId: string) => {
    const response = await axiosClient.get(API_ENDPOINTS.ORDERS.BY_ID(orderId));
    return response.data;
};

/** Submit a return request for an order */
export const requestReturn = async (orderId: string, data: { reason: string; comment?: string }) => {
    const response = await axiosClient.post(API_ENDPOINTS.ORDERS.RETURN_REQUEST(orderId), data);
    return response.data;
};

/** Create a new order */
export const createOrder = async (orderData: Record<string, unknown>) => {
    const response = await axiosClient.post(API_ENDPOINTS.ORDERS.LIST, orderData);
    return response.data;
};
