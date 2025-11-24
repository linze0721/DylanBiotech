import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { getCategoryHierarchy } from '../api/categoryAPI';
import type { CategoryHierarchy } from '../types/category';

/**
 * Custom hook to fetch and cache category hierarchy
 * Returns main categories with their subcategories nested
 */
export const useCategoryHierarchy = (): UseQueryResult<CategoryHierarchy[], Error> => {
    return useQuery({
        queryKey: ['categories', 'hierarchy'],
        queryFn: getCategoryHierarchy,
        staleTime: 5 * 60 * 1000, // 5 minutes - data is considered fresh
        gcTime: 10 * 60 * 1000, // 10 minutes - cache time (formerly cacheTime)
        retry: 2, // Retry failed requests twice
        refetchOnWindowFocus: false, // Don't refetch when window regains focus
    });
};
