// src/api/tagCategoryAPI.ts
import axios from 'axios';
import type { TagCategory } from '../types/tagCategory';

interface TagCategoriesResponse {
    success: boolean;
    tags: TagCategory[];
}

export const getTagCategories = async (): Promise<TagCategory[]> => {
    try {
        const response = await axios.get<TagCategoriesResponse>('/api/tag-categories', {
            params: { isActive: true }
        });
        return response.data.tags || [];
    } catch (error) {
        console.error('Error fetching tag categories:', error);
        return [];
    }
};
