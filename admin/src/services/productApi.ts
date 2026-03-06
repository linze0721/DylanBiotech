import { apiFetch } from '../utils/apiFetch';
import type {
  Product,
  CreateProductData,
  ProductVariant,
  CreateVariantData,
  CategoryRef
} from '../types/product';

export type { Product, CreateProductData, ProductVariant, CreateVariantData, CategoryRef };

export interface ApiResponse<T> {
  success: boolean;
  product?: T;
  message?: string;
}

/**
 * Create a new product (with file upload support)
 */
export async function createProductWithFiles(formData: FormData): Promise<Product> {
  const response = await apiFetch<any>('/products', {
    method: 'POST',
    body: formData,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create product');
  }

  // createProduct controller returns product directly in data
  return response.data;
}

/**
 * Create a new product (legacy - URL only)
 */
export async function createProduct(data: CreateProductData): Promise<Product> {
  const response = await apiFetch<any>('/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create product');
  }

  // createProduct controller returns product directly in data
  return response.data;
}

/**
 * Get a product by ID
 */
export async function getProduct(id: string): Promise<Product> {
  const response = await apiFetch<any>(`/products/${id}`);

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch product');
  }

  // getProduct controller returns { product: ... }
  return response.data.product || response.data;
}

/**
 * Update a product
 */
export async function updateProduct(id: string, data: Partial<CreateProductData>): Promise<Product> {
  const response = await apiFetch<any>(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update product');
  }

  // updateProduct controller returns { product: ... }
  return response.data.product || response.data;
}

/**
 * Update a product (with file upload support)
 */
export async function updateProductWithFiles(id: string, formData: FormData): Promise<Product> {
  const response = await apiFetch<any>(`/products/${id}`, {
    method: 'PUT',
    body: formData,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update product');
  }

  // updateProduct controller returns { product: ... }
  return response.data.product || response.data;
}

/**
 * Delete a product
 */
export async function deleteProduct(id: string): Promise<void> {
  await apiFetch(`/products/${id}`, {
    method: 'DELETE',
  });
}

/**
 * List products with filters
 */
export interface ListProductsParams {
  page?: number;
  limit?: number;
  category?: string;
  brand?: string;
  featured?: boolean;
  search?: string;
  lowStock?: boolean;
}

export interface ListProductsResponse {
  success: boolean;
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}


export async function listProducts(params: ListProductsParams = {}): Promise<ListProductsResponse> {
  const queryParams = new URLSearchParams();
  if (params.page) queryParams.append('page', params.page.toString());
  if (params.limit) queryParams.append('limit', params.limit.toString());
  if (params.category) queryParams.append('category', params.category);
  if (params.brand) queryParams.append('brand', params.brand);
  if (params.featured !== undefined) queryParams.append('featured', params.featured.toString());
  if (params.search) queryParams.append('search', params.search);
  if (params.lowStock !== undefined) queryParams.append('lowStock', params.lowStock.toString());

  const queryString = queryParams.toString();
  const endpoint = `/products${queryString ? `?${queryString}` : ''}`;

  const response = await apiFetch<any>(endpoint);

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch products');
  }

  return response.data;
}

/**
 * Perform bulk operations on products
 */
export async function bulkProductOperations(
  ids: string[],
  action: 'delete' | 'activate' | 'deactivate'
): Promise<{ success: boolean; count: number; message: string }> {
  const response = await apiFetch<any>('/products/bulk-operations', {
    method: 'POST',
    body: JSON.stringify({ ids, action }),
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to perform bulk operation');
  }

  return response.data;
}

// ===== Product Variants =====



export interface VariantApiResponse<T> {
  success: boolean;
  variant?: T;
  variants?: T[];
  message?: string;
}

/**
 * Create a product variant (with file upload support)
 */
export async function createVariantWithFiles(formData: FormData): Promise<ProductVariant> {
  const response = await apiFetch<any>('/products/variants', {
    method: 'POST',
    body: formData,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create variant');
  }

  // createVariant controller returns { variant: ... }
  return response.data.variant || response.data;
}

/**
 * Update a product variant (with file upload support)
 */
export async function updateVariantWithFiles(id: string, formData: FormData): Promise<ProductVariant> {
  const response = await apiFetch<any>(`/products/variants/${id}`, {
    method: 'PUT',
    body: formData,
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to update variant');
  }

  // updateVariant controller returns { variant: ... }
  return response.data.variant || response.data;
}

/**
 * Delete a product variant
 */
export async function deleteVariant(id: string): Promise<void> {
  await apiFetch(`/products/variants/${id}`, {
    method: 'DELETE',
  });
}

/**
 * Create a product variant (legacy - URL only)
 */
export async function createVariant(data: CreateVariantData): Promise<ProductVariant> {
  const response = await apiFetch<any>('/products/variants', {
    method: 'POST',
    body: JSON.stringify(data),
  });

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to create variant');
  }

  // createVariant controller returns { variant: ... }
  return response.data.variant || response.data;
}

/**
 * Get all variants for a product
 */
export async function getProductVariants(productId: string): Promise<ProductVariant[]> {
  const response = await apiFetch<any>(`/products/${productId}/variants`);

  if (!response.success || !response.data) {
    throw new Error(response.message || 'Failed to fetch variants');
  }

  // getVariants controller returns { variants: ... }
  return response.data.variants || [];
}

/**
 * Get low stock products (helper function)
 */
export async function getLowStockProducts(limit: number = 10): Promise<Product[]> {
  const response = await listProducts({ lowStock: true, limit });
  return response.products;
}

/**
 * Duplicate a product (creates a copy with "Copy of" prefix)
 */
export async function duplicateProduct(id: string): Promise<Product> {
  // Fetch the original product
  const original = await getProduct(id);

  // Create a new product with modified data
  const duplicateData: CreateProductData = {
    name: `Copy of ${original.name}`,
    brand: original.brand,
    description: original.description,
    price: original.price,
    costPrice: original.costPrice,
    originalPrice: original.originalPrice,
    discountPercentage: original.discountPercentage,
    mainCategory: typeof original.mainCategory === 'object' && original.mainCategory !== null ? original.mainCategory._id : original.mainCategory,
    subCategory: typeof original.subCategory === 'object' && original.subCategory !== null ? original.subCategory._id : original.subCategory || undefined,
    childCategory: typeof original.childCategory === 'object' && original.childCategory !== null ? original.childCategory._id : original.childCategory || undefined,
    tagCategories: Array.isArray(original.tagCategories)
      ? original.tagCategories.map((t: string | { _id: string }) => typeof t === 'object' && t !== null ? t._id : t)
      : [],
    stock: 0, // Reset stock for duplicate
    image: original.image,
    images: original.images,
    isActive: false, // Inactive by default
    featured: false,
    seo: original.seo,
    specifications: original.specifications,
  };

  return await createProduct(duplicateData);
}
