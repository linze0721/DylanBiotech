import React, { useEffect, useState } from 'react';
import { apiFetch } from '@/utils/apiFetch';
import type { Product } from '@/types/product';
import { ProductCard } from '@/modules/products/components/common/ProductCard';

interface RecommendationsProps {
    productId: string;
    type: 'similar' | 'complementary';
}

export const ProductRecommendations: React.FC<RecommendationsProps> = ({ productId, type }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchRecommendations = async () => {
            if (!productId) return;
            setLoading(true);
            try {
                // apiFetch already resolves to the JSON body
                const res: any = await apiFetch(`/products/${productId}/recommendations`);

                if (res.data) {
                    if (type === 'similar') {
                        setProducts(res.data.similar || []);
                    } else if (type === 'complementary') {
                        setProducts(res.data.complementary || []);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch product recommendations:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchRecommendations();
    }, [productId, type]);

    if (loading) {
        return (
            <div className="py-8">
                <div className="animate-pulse flex space-x-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex-1 space-y-4 py-1">
                            <div className="h-48 bg-gray-200 rounded-xl w-full"></div>
                            <div className="space-y-2">
                                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (products.length === 0) {
        return null; // Return nothing if no recommendations found
    }

    return (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
            <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                <h2 className="text-2xl font-bold text-gray-900">
                    {type === 'similar' ? 'You Might Also Like' : 'Complete The Look'}
                </h2>
            </div>
            <div className="p-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </div>
            </div>
        </div>
    );
};
