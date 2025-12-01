import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { getProducts, getProductsByTagCategory } from '../api/productAPI';
import type { Product } from '../types/product';

interface ProductFilters {
    tagCategory?: string;
    category?: string;
    mainCategory?: string;
    subCategory?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
}

/**
 * Custom hook to fetch products with filters
 * Supports automatic caching and refetching via React Query
 */
export const useProducts = (filters?: ProductFilters): UseQueryResult<Product[], Error> => {
    return useQuery({
        queryKey: ['products', filters],
        queryFn: async () => {
            const response = await getProducts(filters);
            return response.products || [];
        },
        staleTime: 2 * 60 * 1000, // 2 minutes - data is considered fresh
        gcTime: 5 * 60 * 1000, // 5 minutes - cache time
        retry: 2, // Retry failed requests twice
        refetchOnWindowFocus: false, // Don't refetch when window regains focus
    });
};

/**
 * Custom hook to fetch products by tag category
 */
export const useProductsByTagCategory = (tagCategoryName: string): UseQueryResult<Product[], Error> => {
    return useQuery({
        queryKey: ['products', 'tagCategory', tagCategoryName],
        queryFn: () => getProductsByTagCategory(tagCategoryName),
        staleTime: 2 * 60 * 1000,
        gcTime: 5 * 60 * 1000,
        retry: 2,
        refetchOnWindowFocus: false,
        enabled: !!tagCategoryName, // Only run query if tagCategoryName is provided
    });
};
