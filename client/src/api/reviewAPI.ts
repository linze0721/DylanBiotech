import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';

/** Create a product review */
export const createReview = async (data: { product: string; rating: number; comment: string }) => {
    const response = await axiosClient.post(API_ENDPOINTS.REVIEWS.CREATE, data);
    return response.data;
};

/** Fetch reviews for a product */
export const getProductReviews = async (productId: string) => {
    const response = await axiosClient.get(API_ENDPOINTS.REVIEWS.BY_PRODUCT(productId));
    return response.data;
};
