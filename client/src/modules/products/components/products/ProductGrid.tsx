import React from 'react';
import { ProductCard } from '@/modules/products/components/common/ProductCard';
import type { Product } from '@/types/product';

interface ProductGridProps {
    products: Product[];
    variant?: 'default' | 'crazy_deal';
    loading?: boolean;
    columns?: {
        mobile?: number;
        tablet?: number;
        desktop?: number;
    };
}

import { ProductGridSkeleton } from './ProductGridSkeleton';

export const ProductGrid: React.FC<ProductGridProps> = ({
    products,
    variant = 'default',
    loading = false,
    columns = { mobile: 1, tablet: 3, desktop: 4 }
}) => {
    // Build dynamic grid classes based on columns prop
    const gridClasses = `grid gap-6 
        grid-cols-${columns.mobile || 1} 
        md:grid-cols-${columns.tablet || 3} 
        lg:grid-cols-${columns.desktop || 4}`;

    if (loading) {
        return (
            <div className={gridClasses}>
                <ProductGridSkeleton count={8} />
            </div>
        );
    }

    if (products.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="text-gray-400 text-lg mb-2">No products found</div>
                <p className="text-gray-500 text-sm">Check back later for new arrivals!</p>
            </div>
        );
    }

    return (
        <div className={gridClasses}>
            {products.map((product) => (
                <ProductCard
                    key={product._id}
                    product={product}
                    variant={variant}
                />
            ))}
        </div>
    );
};
