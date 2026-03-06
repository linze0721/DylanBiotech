// src/components/products/BestSellers.tsx
import React from 'react';
import { ProductSection } from './ProductSection';

export const BestSellers: React.FC = () => {
    return (
        <ProductSection
            title="Best Sellers"
            description="Our most loved products"
            filters={{ featured: true }}
            sortBy="-rating"
            limit={12}
            layout="carousel"
            variant="default"
            showViewAll={true}
            viewAllLink="/products?tagCategory=Best%20Seller"
        />
    );
};

export default BestSellers;
