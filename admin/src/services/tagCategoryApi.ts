// src/services/tagCategoryApi.ts
import { apiFetch } from '../utils/apiFetch';

export interface TagCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive: boolean;
  productCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  tags?: T[];
  tag?: T;
  message?: string;
}

/**
 * List all tag categories
 */
export interface ListTagCategoriesOptions {
  isActive?: boolean;
  all?: boolean; // If true, returns all tags regardless of isActive status
}

export async function listTagCategories(options?: ListTagCategoriesOptions): Promise<TagCategory[]> {
  const queryParams = new URLSearchParams();
  if (options?.isActive !== undefined) {
    queryParams.append('isActive', options.isActive.toString());
  }
  if (options?.all !== undefined) {
    queryParams.append('all', options.all.toString());
  }

  const queryString = queryParams.toString();
  const endpoint = `/tag-categories${queryString ? `?${queryString}` : ''}`;

  const response = await apiFetch<any>(endpoint);

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch tag categories');
  }

  // listTags returns { tags } in data
  return response.data.tags || [];
}

/**
 * Get active tag categories only
 */
export async function getActiveTagCategories(): Promise<TagCategory[]> {
  return await listTagCategories({ isActive: true });
}

/**
 * Get tag category by slug
 */
export async function getTagCategoryBySlug(slug: string): Promise<TagCategory> {
  const response = await apiFetch<any>(`/tag-categories/${slug}`);

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch tag category');
  }

  // getTag returns { tag } in data
  return response.data.tag;
}

/**
 * Get tag category by ID (from list, then find by ID)
 * Searches both active and inactive tags
 */
export async function getTagCategoryById(id: string): Promise<TagCategory | null> {
  const allTags = await listTagCategories({ all: true });
  return allTags.find((tag) => tag._id === id) || null;
}

/**
 * Create a new tag category (with file upload support)
 */
export interface CreateTagCategoryData {
  name: string;
  slug: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
}

export async function createTagCategoryWithFile(formData: FormData): Promise<TagCategory> {
  const response = await apiFetch<any>('/tag-categories', {
    method: 'POST',
    body: formData,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create tag category');
  }

  // createTag returns { tag } in data
  return response.data.tag;
}

/**
 * Create a new tag category (URL only)
 */
export async function createTagCategory(data: CreateTagCategoryData): Promise<TagCategory> {
  const response = await apiFetch<any>('/tag-categories', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create tag category');
  }

  // createTag returns { tag } in data
  return response.data.tag;
}

/**
 * Update a tag category (with file upload support)
 */
export interface UpdateTagCategoryData {
  name?: string;
  slug?: string;
  description?: string;
  color?: string;
  icon?: string;
  isActive?: boolean;
}

export async function updateTagCategoryWithFile(id: string, formData: FormData): Promise<TagCategory> {
  const response = await apiFetch<any>(`/tag-categories/${id}`, {
    method: 'PUT',
    body: formData,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update tag category');
  }

  // updateTag returns { tag } in data
  return response.data.tag;
}

/**
 * Update a tag category (URL only)
 */
export async function updateTagCategory(id: string, data: UpdateTagCategoryData): Promise<TagCategory> {
  const response = await apiFetch<any>(`/tag-categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update tag category');
  }

  // updateTag returns { tag } in data
  return response.data.tag;
}

/**
 * Delete a tag category
 */
export async function deleteTagCategory(id: string): Promise<void> {
  await apiFetch(`/tag-categories/${id}`, {
    method: 'DELETE',
  });
}

