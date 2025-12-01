import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight } from 'react-icons/fi';
import { getProducts } from '../../api/productAPI';
import { ProductGrid } from './ProductGrid';
import { ProductCarousel } from './ProductCarousel';
import type { Product } from '../../types/product';

interface ProductSectionProps {
    title: string;
    description?: string;
    filters?: Record<string, any>;
    sortBy?: string;
    limit?: number;
    layout?: 'grid' | 'carousel';
    variant?: 'default' | 'crazy_deal';
    showViewAll?: boolean;
    viewAllLink?: string;
    columns?: {
        mobile?: number;
        tablet?: number;
        desktop?: number;
    };
    products?: Product[];
    loading?: boolean;
}

export const ProductSection: React.FC<ProductSectionProps> = ({
    title,
    description,
    filters = {},
    sortBy,
    limit = 8,
    layout = 'grid',
    variant = 'default',
    showViewAll = true,
    viewAllLink = '/products',
    columns,
    products: externalProducts,
    loading: externalLoading
}) => {
    const [internalProducts, setInternalProducts] = useState<Product[]>([]);
    const [internalLoading, setInternalLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Use external data if provided, otherwise use internal state
    const products = externalProducts || internalProducts;
    const loading = externalLoading !== undefined ? externalLoading : internalLoading;

    // Serialize filters to avoid infinite re-renders from object reference changes
    const filtersKey = JSON.stringify(filters);

    useEffect(() => {
        // Skip fetching if external products are provided
        if (externalProducts) return;

        // Debounce to prevent rapid-fire requests
        const timeoutId = setTimeout(async () => {
            try {
                setInternalLoading(true);
                const params = new URLSearchParams();

                // Add filters
                const parsedFilters = JSON.parse(filtersKey);
                Object.entries(parsedFilters).forEach(([key, value]) => {
                    params.append(key, String(value));
                });

                // Add pagination
                params.append('page', '1');
                params.append('limit', String(limit));

                // Add sorting if provided
                if (sortBy) {
                    params.append('sort', sortBy);
                }

                const response = await getProducts(params);
                setInternalProducts(response.products || []);
                setError(null);
            } catch (err) {
                console.error('Failed to fetch products:', err);
                setError('Failed to load products');
            } finally {
                setInternalLoading(false);
            }
        }, 300); // 300ms debounce

        return () => clearTimeout(timeoutId);
    }, [filtersKey, sortBy, limit, externalProducts]);

    return (
        <section className="py-12 px-4">
            <div className="max-w-7xl mx-auto">
                {/* Section Header */}
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                            {title}
                        </h2>
                        {description && (
                            <p className="text-gray-600 text-sm md:text-base">{description}</p>
                        )}
                    </div>

                    {showViewAll && !loading && products.length > 0 && (
                        <Link
                            to={viewAllLink}
                            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold text-sm md:text-base group transition-colors"
                        >
                            View All
                            <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                    )}
                </div>

                {/* Error State */}
                {error && (
                    <div className="text-center py-16">
                        <div className="text-red-500 text-lg mb-2">{error}</div>
                        <button
                            onClick={() => window.location.reload()}
                            className="text-indigo-600 hover:text-indigo-700 font-semibold"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Products Display */}
                {!error && (
                    layout === 'grid' ? (
                        <ProductGrid
                            products={products}
                            variant={variant}
                            loading={loading}
                            columns={columns}
                        />
                    ) : (
                        <ProductCarousel
                            products={products}
                            variant={variant}
                        />
                    )
                )}
            </div>
        </section>
    );
};
