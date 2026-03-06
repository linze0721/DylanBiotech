// src/api/tagCategoryAPI.ts
import axiosClient from './axiosClient';
import type { TagCategory } from '../types/tagCategory';

interface TagCategoriesResponse {
    success: boolean;
    tags: TagCategory[];
}

export const getTagCategories = async (): Promise<TagCategory[]> => {
    try {
        const response = await axiosClient.get<TagCategoriesResponse>('/tag-categories', {
            params: { isActive: true }
        });
        const data = response.data as any; // Cast to access potential nested data
        return data.data?.tags || data.tags || [];
    } catch (error) {
        console.error('Error fetching tag categories:', error);
        return [];
    }
};
