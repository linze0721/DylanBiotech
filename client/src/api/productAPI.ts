import axiosClient from './axiosClient';
import { API_ENDPOINTS } from '../constants/api';
import type { Product, ProductVariant } from '../types/product';

interface ProductsResponse {
  products?: Product[];
  total?: number;
  page?: number;
  totalPages?: number;
}

export const getProducts = async (params?: any): Promise<ProductsResponse> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.PRODUCTS.LIST, { params });
    const data = response.data;

    // Handle both flat array and paginated response
    if (Array.isArray(data)) {
      return { products: data };
    }
    return data as ProductsResponse;
  } catch (error) {
    console.error('Error fetching products:', error);
    return { products: [] };
  }
};

export const getProductsByTagCategory = async (tagCategoryName: string): Promise<Product[]> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.PRODUCTS.LIST, {
      params: { tagCategory: tagCategoryName }
    });
    const data = response.data;
    return Array.isArray(data) ? data : data.products || [];
  } catch (error) {
    console.error('Error fetching products by tag category:', error);
    return [];
  }
};

export const getProductById = async (id: string): Promise<Product | null> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.PRODUCTS.DETAILS(id));
    const data = response.data;
    return data.product || null;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
};

export const getProductVariants = async (productId: string): Promise<ProductVariant[]> => {
  try {
    const response = await axiosClient.get(API_ENDPOINTS.PRODUCTS.VARIANTS(productId));
    const data = response.data;
    return data.variants || [];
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
    const response = await axiosClient.post(API_ENDPOINTS.PRODUCTS.VALIDATE_CART, { items });
    const data = response.data;
    return data.validatedItems || [];
  } catch (error) {
    console.error('Error validating cart:', error);
    return [];
  }
};
