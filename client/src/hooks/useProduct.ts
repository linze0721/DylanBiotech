import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { getProductById, getProductVariants } from '../api/productAPI';
import type { Product, ProductVariant } from '../types/product';

/**
 * Custom hook to fetch a single product by ID
 */
export const useProduct = (productId: string | undefined): UseQueryResult<Product | null, Error> => {
    return useQuery({
        queryKey: ['product', productId],
        queryFn: () => getProductById(productId!),
        staleTime: 5 * 60 * 1000, // 5 minutes - product details change less frequently
        gcTime: 10 * 60 * 1000, // 10 minutes cache
        retry: 2,
        refetchOnWindowFocus: false,
        enabled: !!productId, // Only run query if productId is provided
    });
};

/**
 * Custom hook to fetch product variants
 */
export const useProductVariants = (productId: string | undefined): UseQueryResult<ProductVariant[], Error> => {
    return useQuery({
        queryKey: ['product', productId, 'variants'],
        queryFn: () => getProductVariants(productId!),
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        retry: 2,
        refetchOnWindowFocus: false,
        enabled: !!productId, // Only run query if productId is provided
    });
};
