import React, { useMemo } from 'react';
import { ProductSection } from './ProductSection';
import { useProductsByTagCategory } from '@/modules/products/hooks/useProducts';

export const NewArrivals: React.FC = () => {
    // Fetch new arrivals using React Query
    const { data: products = [], isLoading } = useProductsByTagCategory('New Arrivals');

    // Memoize props to prevent unnecessary re-renders
    const filters = useMemo(() => ({
        tagCategory: 'New Arrivals'
    }), []);

    return (
        <ProductSection
            title="New Arrivals 🆕"
            description="Fresh threads just landed"
            filters={filters}
            products={products}
            loading={isLoading}
            sortBy="-createdAt"
            layout="grid"
            limit={8}
            viewAllLink="/products?tagCategory=New%20Arrivals"
        />
    );
};
