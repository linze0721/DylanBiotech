import axiosClient from './axiosClient';
import type { Product, ProductVariant } from '../types/product';

interface ProductsResponse {
  products?: Product[];
  total?: number;
  page?: number;
  totalPages?: number;
}

interface ProductResponse {
  success: boolean;
  product: Product;
}

interface VariantsResponse {
  success: boolean;
  variants: ProductVariant[];
}

export const getProducts = async (params?: any): Promise<ProductsResponse> => {
  try {
    const response = await axiosClient.get<ProductsResponse | Product[]>('/products', { params });
    const data = response.data as any;
    const actualData = data.data || data;

    // Handle both flat array and paginated response
    if (Array.isArray(actualData)) {
      return { products: actualData };
    }
    return actualData;
  } catch (error) {
    console.error('Error fetching products:', error);
    return { products: [] }; // Return empty array on error
  }
};

export const getProductsByTagCategory = async (tagCategoryName: string): Promise<Product[]> => {
  try {
    const response = await axiosClient.get<ProductsResponse | Product[]>('/products', {
      params: { tagCategory: tagCategoryName }
    });
    const data = response.data as any;
    const actualData = data.data || data;
    return Array.isArray(actualData) ? actualData : actualData.products || [];
  } catch (error) {
    console.error('Error fetching products by tag category:', error);
    return [];
  }
};

export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const response = await axiosClient.get<ProductResponse>(`/products/${id}`);
    const data = response.data as any;
    const actualData = data.data || data;
    return actualData.product || null;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
};

export const getProductVariants = async (productId: string): Promise<ProductVariant[]> => {
  try {
    const response = await axiosClient.get<VariantsResponse>(`/products/${productId}/variants`);
    const data = response.data as any;
    const actualData = data.data || data;
    return actualData.variants || [];
  } catch (error) {
    console.error('Error fetching product variants:', error);
    return [];
  }
};

export const validateCart = async (items: { productId: string; variantId?: string; quantity: number }[]): Promise<{
  product: Product;
  variant?: any;
  quantity: number;
  price: number;
  stock: number;
}[]> => {
  try {
    const response = await axiosClient.post('/products/validate-cart', { items });
    const data = response.data as any;
    const actualData = data.data || data;
    return actualData.validatedItems || [];
  } catch (error) {
    console.error('Error validating cart:', error);
    return [];
  }
};
