// src/api/tagCategoryAPI.ts
import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';
import type { TagCategory } from '../types/tagCategory';

export const getTagCategories = async (): Promise<TagCategory[]> => {
    try {
        const response = await axiosClient.get(API_ENDPOINTS.TAG_CATEGORIES.LIST, {
            params: { isActive: true }
        });
        const data = response.data;
        return data?.tags || [];
    } catch (error) {
        console.error('Error fetching tag categories:', error);
        return [];
    }
};
