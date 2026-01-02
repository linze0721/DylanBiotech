// src/components/categories/ShopByCategory.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiGrid, FiArrowRight } from 'react-icons/fi';
import { getCategoryHierarchy } from '../../api/categoryAPI';
import type { CategoryHierarchy } from '../../types/category';

// Category images/icons mapping - can be extended with actual images
const categoryIcons: Record<string, string> = {
    'Men': '👔',
    'Women': '👗',
    'Kids': '🧒',
    'Accessories': '👜',
    'Footwear': '👟',
    'Electronics': '📱',
    'Home': '🏠',
    'Beauty': '💄',
};

const categoryColors: Record<string, string> = {
    'Men': 'from-blue-500 to-indigo-600',
    'Women': 'from-pink-500 to-rose-600',
    'Kids': 'from-amber-400 to-orange-500',
    'Accessories': 'from-purple-500 to-violet-600',
    'Footwear': 'from-emerald-500 to-teal-600',
    'Electronics': 'from-cyan-500 to-blue-600',
    'Home': 'from-green-500 to-emerald-600',
    'Beauty': 'from-fuchsia-500 to-pink-600',
};

export const ShopByCategory: React.FC = () => {
    const [categories, setCategories] = useState<CategoryHierarchy[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await getCategoryHierarchy();
                setCategories(data);
            } catch (error) {
                console.error('Error loading categories:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCategories();
    }, []);

    if (loading) {
        return (
            <section className="py-12 px-4">
                <div className="max-w-7xl mx-auto">
                    <div className="animate-pulse">
                        <div className="h-10 bg-gray-200 rounded w-64 mb-8"></div>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-40 bg-gray-200 rounded-2xl"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (categories.length === 0) return null;

    return (
        <section className="py-12 px-4 bg-gradient-to-b from-gray-50 to-white">
            <div className="max-w-7xl mx-auto">
                {/* Section Header */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 rounded-xl">
                            <FiGrid className="text-indigo-600 text-xl" />
                        </div>
                        <div>
                            <h2 className="text-2xl md:text-3xl font-black text-gray-900">
                                Shop by Category
                            </h2>
                            <p className="text-gray-500 text-sm">Browse our collections</p>
                        </div>
                    </div>
                    <Link
                        to="/products"
                        className="hidden md:flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold group transition-colors"
                    >
                        View All
                        <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {/* Category Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {categories.map((category) => {
                        const icon = categoryIcons[category.name] || '📦';
                        const gradient = categoryColors[category.name] || 'from-gray-500 to-gray-600';

                        return (
                            <Link
                                key={category._id}
                                to={`/products?category=${category._id}`}
                                className="group relative overflow-hidden rounded-2xl aspect-[4/3] bg-gradient-to-br shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                            >
                                {/* Gradient Background */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-90 group-hover:opacity-100 transition-opacity`} />

                                {/* Pattern Overlay */}
                                <div className="absolute inset-0 opacity-10">
                                    <div className="absolute inset-0" style={{
                                        backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                                        backgroundSize: '20px 20px'
                                    }} />
                                </div>

                                {/* Content */}
                                <div className="relative h-full flex flex-col items-center justify-center p-4 text-white">
                                    <span className="text-4xl mb-2 transform group-hover:scale-110 transition-transform">
                                        {icon}
                                    </span>
                                    <h3 className="text-lg md:text-xl font-bold text-center">
                                        {category.name}
                                    </h3>
                                </div>

                                {/* Hover Arrow */}
                                <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <FiArrowRight className="text-white text-xl" />
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Mobile View All Button */}
                <Link
                    to="/products"
                    className="md:hidden flex items-center justify-center gap-2 mt-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
                >
                    View All Categories
                    <FiArrowRight />
                </Link>
            </div>
        </section>
    );
};

export default ShopByCategory;
