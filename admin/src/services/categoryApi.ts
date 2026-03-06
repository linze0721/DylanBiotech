// src/services/categoryApi.ts
import { apiFetch } from '../utils/apiFetch';

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  isMain: boolean;
  parent?: string | { _id: string; name: string };
  parentCategory?: string;
  level: number; // 0 = parent, 1 = main, 2 = sub
  order: number;
  productCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  categories?: T[];
  category?: T;
  message?: string;
}

/**
 * List all categories
 */
export interface ListCategoriesOptions {
  isMain?: boolean;
  isActive?: boolean;
  all?: boolean; // If true, returns all categories regardless of isActive status
}

export async function listCategories(options?: ListCategoriesOptions): Promise<Category[]> {
  const queryParams = new URLSearchParams();
  if (options?.isMain !== undefined) {
    queryParams.append('isMain', options.isMain.toString());
  }
  if (options?.isActive !== undefined) {
    queryParams.append('isActive', options.isActive.toString());
  }
  if (options?.all !== undefined) {
    queryParams.append('all', options.all.toString());
  }

  const queryString = queryParams.toString();
  const endpoint = `/categories${queryString ? `?${queryString}` : ''}`;

  const response = await apiFetch<any>(endpoint);

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch categories');
  }

  // getAllCategories controller returns categories array directly in data
  return response.data;
}

/**
 * Get main categories only (for mainCategory dropdown)
 */
export async function getMainCategories(): Promise<Category[]> {
  const categories = await listCategories({ isMain: true, isActive: true });
  return categories;
}

/**
 * Get sub categories for a main category
 */
export async function getSubCategories(mainCategoryId: string): Promise<Category[]> {
  const categories = await listCategories({ isMain: false, isActive: true });
  return categories.filter((cat) => {
    const parentId =
      typeof cat.parent === 'object' && cat.parent !== null ? cat.parent._id : cat.parent;
    return (parentId === mainCategoryId || cat.parentCategory === mainCategoryId) && cat.level === 1;
  });
}

/**
 * Get child categories for a sub category (third level)
 */
export async function getChildCategories(subCategoryId: string): Promise<Category[]> {
  const categories = await listCategories({ isMain: false, isActive: true });
  return categories.filter((cat) => {
    const parentId =
      typeof cat.parent === 'object' && cat.parent !== null ? cat.parent._id : cat.parent;
    return (parentId === subCategoryId || cat.parentCategory === subCategoryId) && cat.level === 2;
  });
}

/**
 * Get category by slug
 */
export async function getCategoryBySlug(slug: string): Promise<Category> {
  const response = await apiFetch<any>(`/categories/${slug}`);

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch category');
  }

  // getCategoryBySlug controller returns category directly in data
  return response.data;
}

/**
 * Get category by ID (from list, then find by ID)
 * Searches both active and inactive categories
 */
export async function getCategoryById(id: string): Promise<Category | null> {
  const allCategories = await listCategories({ all: true });
  return allCategories.find((cat) => cat._id === id) || null;
}

/**
 * Create a new category (with file upload support)
 */
export interface CreateCategoryData {
  name: string;
  description: string;
  image?: string;
  isMain: boolean;
  parent?: string;
  isActive?: boolean;
}

export async function createCategoryWithFile(formData: FormData): Promise<Category> {
  const response = await apiFetch<any>('/categories', {
    method: 'POST',
    body: formData,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create category');
  }

  // createCategory controller returns category directly in data
  return response.data;
}

/**
 * Create a new category (URL only)
 */
export async function createCategory(data: CreateCategoryData): Promise<Category> {
  const response = await apiFetch<any>('/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create category');
  }

  // createCategory controller returns category directly in data
  return response.data;
}

/**
 * Update a category (with file upload support)
 */
export interface UpdateCategoryData {
  name?: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

export async function updateCategoryWithFile(id: string, formData: FormData): Promise<Category> {
  const response = await apiFetch<any>(`/categories/${id}`, {
    method: 'PUT',
    body: formData,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update category');
  }

  // updateCategory controller returns category directly in data
  return response.data;
}

/**
 * Update a category (URL only)
 */
export async function updateCategory(id: string, data: UpdateCategoryData): Promise<Category> {
  const response = await apiFetch<any>(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update category');
  }

  // updateCategory controller returns category directly in data
  return response.data;
}

/**
 * Delete a category
 */
export async function deleteCategory(id: string): Promise<void> {
  await apiFetch(`/categories/${id}`, {
    method: 'DELETE',
  });
}

/**
 * Get count of all descendants (children, grandchildren) for a category
 */
export async function getCategoryDescendantsCount(id: string): Promise<number> {
  const response = await apiFetch<any>(`/categories/${id}/descendants-count`);
  // Controller returns { count } inside data
  // response.data is { count: number }
  return response.data?.count || 0;
}

/**
 * Get list of all descendants for a category
 */
export async function getCategoryDescendants(id: string): Promise<Category[]> {
  const response = await apiFetch<any>(`/categories/${id}/descendants`);
  // Controller returns descendants array directly in data
  return response.data || [];
}

/**
 * Reorder categories
 */
export async function reorderCategories(updates: Array<{ id: string; order: number }>): Promise<{ success: boolean; updated: number }> {
  const response = await apiFetch<any>('/categories/reorder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ updates }),
  });
  // Controller returns result directly in data
  return response.data;
}

