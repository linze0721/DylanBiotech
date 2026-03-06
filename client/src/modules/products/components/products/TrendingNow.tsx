import React, { useMemo } from 'react';
import { ProductSection } from './ProductSection';
import { useProductsByTagCategory } from '@/modules/products/hooks/useProducts';

export const TrendingNow: React.FC = () => {
    // Fetch trending products using React Query
    const { data: products = [], isLoading } = useProductsByTagCategory('Trending Now');

    // Memoize props to prevent unnecessary re-renders
    const filters = useMemo(() => ({
        tagCategory: 'Trending Now'
    }), []);

    return (
        <ProductSection
            title="Trending Now 🔥"
            description="The hottest drops everyone is talking about"
            filters={filters}
            products={products}
            loading={isLoading}
            sortBy="-rating"
            layout="carousel"
            limit={12}
            viewAllLink="/products?tagCategory=Trending%20Now"
        />
    );
};
