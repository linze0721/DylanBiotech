import React, { useMemo } from 'react';
import { ProductSection } from './ProductSection';

export const FeaturedProducts: React.FC = () => {
    // Memoize filters to prevent unnecessary re-renders
    const filters = useMemo(() => ({ featured: true }), []);

    return (
        <ProductSection
            title="Featured Products ⭐"
            description="Handpicked premium selections just for you"
            filters={filters}
            layout="grid"
            limit={8}
            viewAllLink="/products?featured=true"
        />
    );
};
