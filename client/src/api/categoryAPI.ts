import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';
import type { Category, CreateCategoryInput, UpdateCategoryInput, CategoryHierarchy } from '../types/category';

export const getCategories = async (): Promise<Category[]> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.CATEGORIES.LIST);
    const data = response.data;
    return (Array.isArray(data) ? data : data?.categories || []) as Category[];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
};

export const getCategoryHierarchy = async (): Promise<CategoryHierarchy[]> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.CATEGORIES.HIERARCHY);
    const data = response.data;
    return (Array.isArray(data) ? data : data?.categories || []) as CategoryHierarchy[];
  } catch (error) {
    console.error('Error fetching category hierarchy:', error);
    return [];
  }
};

export const getFeaturedCategories = async (): Promise<Category[]> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.CATEGORIES.FEATURED);
    const data = response.data;
    return (Array.isArray(data) ? data : data?.categories || []) as Category[];
  } catch (error) {
    console.error('Error fetching featured categories:', error);
    return [];
  }
};

export const getCategoriesWithCount = async (): Promise<Category[]> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.CATEGORIES.WITH_COUNT);
    const data = response.data;
    return (Array.isArray(data) ? data : data?.categories || []) as Category[];
  } catch (error) {
    console.error('Error fetching categories with count:', error);
    return [];
  }
};

export const getCategoryById = async (id: string): Promise<Category | null> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.CATEGORIES.BY_ID(id));
    return response.data as Category;
  } catch (error) {
    console.error('Error fetching category:', error);
    return null;
  }
};

export const getCategoryBySlug = async (slug: string): Promise<Category | null> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.CATEGORIES.BY_SLUG(slug));
    return response.data as Category;
  } catch (error) {
    console.error('Error fetching category by slug:', error);
    return null;
  }
};

export const searchCategories = async (query: string): Promise<Category[]> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.CATEGORIES.SEARCH(query));
    const data = response.data;
    return (Array.isArray(data) ? data : data?.categories || []) as Category[];
  } catch (error) {
    console.error('Error searching categories:', error);
    return [];
  }
};

// Admin functions (require authentication)
export const createCategory = async (categoryData: CreateCategoryInput): Promise<Category | null> => {
  try {
    const response = await axiosClient.post(API_ENDPOINTS.CATEGORIES.LIST, categoryData);
    return response.data as Category;
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
};

export const updateCategory = async (id: string, categoryData: UpdateCategoryInput): Promise<Category | null> => {
  try {
    const response = await axiosClient.put(API_ENDPOINTS.CATEGORIES.BY_ID(id), categoryData);
    return response.data as Category;
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
};

export const deleteCategory = async (id: string): Promise<boolean> => {
  try {
    await axiosClient.delete(API_ENDPOINTS.CATEGORIES.BY_ID(id));
    return true;
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
};