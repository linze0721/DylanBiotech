import axiosClient from './axiosClient';
import type { Category, CreateCategoryInput, UpdateCategoryInput, CategoryHierarchy, CategoryAPIResponse } from '../types/category';

const API_BASE_URL = '/categories';

export const getCategories = async (): Promise<Category[]> => {
  try {
    const response = await axiosClient.get<CategoryAPIResponse>(API_BASE_URL);
    const data = response.data as any;
    // Check if data.data is the array directly, or if it's nested
    const categories = (Array.isArray(data.data) ? data.data : data.data?.categories || data.categories) as Category[];
    return categories || [];
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
};

export const getCategoryHierarchy = async (): Promise<CategoryHierarchy[]> => {
  try {
    const response = await axiosClient.get<CategoryAPIResponse>(`${API_BASE_URL}/hierarchy`);
    const data = response.data as any;
    // The controller returns ApiResponse.success(..., hierarchy) where hierarchy is the array
    // So data.data IS the array.
    const categories = (Array.isArray(data.data) ? data.data : data.data?.categories || data.categories) as CategoryHierarchy[];
    return categories || [];
  } catch (error) {
    console.error('Error fetching category hierarchy:', error);
    return [];
  }
};

export const getFeaturedCategories = async (): Promise<Category[]> => {
  try {
    const response = await axiosClient.get<Category[]>(`${API_BASE_URL}?featured=true`);
    const data = response.data as any;
    // data.data is the array
    return (Array.isArray(data.data) ? data.data : data.data?.categories || data.categories || data) as Category[];
  } catch (error) {
    console.error('Error fetching featured categories:', error);
    return [];
  }
};

export const getCategoriesWithCount = async (): Promise<Category[]> => {
  try {
    const response = await axiosClient.get<Category[]>(`${API_BASE_URL}/with-count`);
    const data = response.data as any;
    return (Array.isArray(data.data) ? data.data : data.data?.categories || data.categories || data) as Category[];
  } catch (error) {
    console.error('Error fetching categories with count:', error);
    return [];
  }
};

export const getCategoryById = async (id: string): Promise<Category | null> => {
  try {
    const response = await axiosClient.get<Category>(`${API_BASE_URL}/${id}`);
    const data = response.data as any;
    return (data.data || data) as Category;
  } catch (error) {
    console.error('Error fetching category:', error);
    return null;
  }
};

export const getCategoryBySlug = async (slug: string): Promise<Category | null> => {
  try {
    const response = await axiosClient.get<Category>(`${API_BASE_URL}/slug/${slug}`);
    const data = response.data as any;
    return (data.data || data) as Category;
  } catch (error) {
    console.error('Error fetching category by slug:', error);
    return null;
  }
};

export const searchCategories = async (query: string): Promise<Category[]> => {
  try {
    const response = await axiosClient.get<Category[]>(`${API_BASE_URL}?search=${encodeURIComponent(query)}`);
    const data = response.data as any;
    return (Array.isArray(data.data) ? data.data : data.data?.categories || data.categories || data) as Category[];
  } catch (error) {
    console.error('Error searching categories:', error);
    return [];
  }
};

// Admin functions (require authentication)
export const createCategory = async (categoryData: CreateCategoryInput): Promise<Category | null> => {
  try {
    // Auth header handled by axiosClient interceptor
    const response = await axiosClient.post<Category>(API_BASE_URL, categoryData);
    const data = response.data as any;
    return (data.data || data) as Category;
  } catch (error) {
    console.error('Error creating category:', error);
    throw error;
  }
};

export const updateCategory = async (id: string, categoryData: UpdateCategoryInput): Promise<Category | null> => {
  try {
    const response = await axiosClient.put<Category>(`${API_BASE_URL}/${id}`, categoryData);
    const data = response.data as any;
    return (data.data || data) as Category;
  } catch (error) {
    console.error('Error updating category:', error);
    throw error;
  }
};

export const deleteCategory = async (id: string): Promise<boolean> => {
  try {
    await axiosClient.delete(`${API_BASE_URL}/${id}`);
    return true;
  } catch (error) {
    console.error('Error deleting category:', error);
    throw error;
  }
}; 