import axios from 'axios';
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

export const getProducts = async (params?: any): Promise<Product[]> => {
  try {
    const response = await axios.get<ProductsResponse | Product[]>('/api/products', { params });
    // Handle both flat array and paginated response
    return Array.isArray(response.data) ? response.data : response.data.products || [];
  } catch (error) {
    console.error('Error fetching products:', error);
    return []; // Return empty array on error
  }
};

export const getProductsByTagCategory = async (tagCategoryName: string): Promise<Product[]> => {
  try {
    const response = await axios.get<ProductsResponse | Product[]>('/api/products', {
      params: { tagCategory: tagCategoryName }
    });
    return Array.isArray(response.data) ? response.data : response.data.products || [];
  } catch (error) {
    console.error('Error fetching products by tag category:', error);
    return [];
  }
};

export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const response = await axios.get<ProductResponse>(`/api/products/${id}`);
    return response.data.product || null;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
};

export const getProductVariants = async (productId: string): Promise<ProductVariant[]> => {
  try {
    const response = await axios.get<VariantsResponse>(`/api/products/${productId}/variants`);
    return response.data.variants || [];
  } catch (error) {
    console.error('Error fetching product variants:', error);
    return [];
  }
};
