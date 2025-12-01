import React from 'react';
import { Link } from 'react-router-dom';
import { useProductsByTagCategory } from '../../hooks/useProducts';
import { FiClock, FiZap } from 'react-icons/fi';
import { ProductCard } from '../common/ProductCard';

const FlashDrops: React.FC = () => {
    // Fetch flash drops using React Query
    const { data: products = [], isLoading: loading } = useProductsByTagCategory('Flash Drops');

    // Limit to 8 products for better UX
    const deals = products.slice(0, 8);

    if (loading) {
        return (
            <section className="py-16 px-4 bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50">
                <div className="max-w-7xl mx-auto">
                    <div className="animate-pulse">
                        <div className="h-12 bg-gray-200 rounded w-1/3 mx-auto mb-8"></div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="bg-white rounded-2xl h-80"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (deals.length === 0) {
        return null; // Don't show section if no deals
    }

    return (
        <section className="py-16 px-4 bg-gradient-to-br from-pink-50 via-purple-50 to-indigo-50 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-0 left-0 w-96 h-96 bg-pink-500 rounded-full filter blur-3xl"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full filter blur-3xl"></div>
            </div>

            <div className="max-w-7xl mx-auto relative z-10">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-2 rounded-full mb-4 animate-pulse shadow-lg">
                        <FiZap className="text-yellow-300" />
                        <span className="font-bold text-sm uppercase tracking-wider">Limited Edition</span>
                    </div>
                    <h2 className="text-5xl font-extrabold bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                        ⚡ Flash Drops ⚡
                    </h2>
                    <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                        Exclusive gear, limited quantities. Get it before it's gone.
                    </p>
                    <div className="flex items-center justify-center gap-2 mt-4 text-red-600 font-semibold">
                        <FiClock className="animate-spin" />
                        <span>Dropping fast</span>
                    </div>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {deals.map((product) => (
                        <ProductCard
                            key={product._id}
                            product={product}
                            variant="crazy_deal"
                        />
                    ))}
                </div>

                {/* View All Link */}
                <div className="text-center">
                    <Link
                        to="/products?tagCategory=Flash%20Drops"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white px-8 py-3 rounded-full font-bold hover:from-pink-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                        View All Flash Drops
                        <span className="text-xl">→</span>
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default FlashDrops;
