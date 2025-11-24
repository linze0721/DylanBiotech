import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProductsByTagCategory } from '../../api/productAPI';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import type { Product } from '../../types/product';
import { FiShoppingCart, FiHeart, FiClock, FiZap } from 'react-icons/fi';

const CrazyDeals: React.FC = () => {
    const [deals, setDeals] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();

    useEffect(() => {
        const fetchDeals = async () => {
            try {
                setLoading(true);
                const products = await getProductsByTagCategory('Crazy Deals');
                // Limit to 8 products for better UX
                setDeals(products.slice(0, 8));
            } catch (error) {
                console.error('Failed to fetch crazy deals:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDeals();
    }, []);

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
                        <span className="font-bold text-sm uppercase tracking-wider">Limited Time Offer</span>
                    </div>
                    <h2 className="text-5xl font-extrabold bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                        🔥 Crazy Deals 🔥
                    </h2>
                    <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                        Unbelievable prices on premium products. Don't miss out!
                    </p>
                    <div className="flex items-center justify-center gap-2 mt-4 text-red-600 font-semibold">
                        <FiClock className="animate-spin" />
                        <span>Hurry! Deals end soon</span>
                    </div>
                </div>

                {/* Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {deals.map((product) => (
                        <div
                            key={product._id}
                            className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-2 relative"
                        >
                            {/* Deal Badge */}
                            <div className="absolute top-3 right-3 z-10 bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-bounce">
                                HOT DEAL
                            </div>

                            {/* Wishlist Button */}
                            <button
                                onClick={() => toggleWishlist(product)}
                                className="absolute top-3 left-3 z-10 bg-white p-2 rounded-full shadow-md hover:scale-110 transition-transform"
                            >
                                <FiHeart
                                    className={`text-lg ${isInWishlist(product._id) ? 'fill-pink-500 text-pink-500' : 'text-gray-600'
                                        }`}
                                />
                            </button>

                            {/* Product Image */}
                            <Link to={`/products/${product._id}`} className="block relative aspect-square bg-gray-100 overflow-hidden">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                />
                                {product.stock < 10 && product.stock > 0 && (
                                    <div className="absolute bottom-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                                        Only {product.stock} left!
                                    </div>
                                )}
                            </Link>

                            {/* Product Info */}
                            <div className="p-4">
                                <div className="text-xs text-indigo-600 font-semibold mb-1">{product.brand}</div>
                                <Link
                                    to={`/products/${product._id}`}
                                    className="text-base font-bold text-gray-900 hover:text-indigo-600 block mb-2 line-clamp-2 min-h-[3rem]"
                                >
                                    {product.name}
                                </Link>

                                {/* Price */}
                                <div className="flex items-baseline gap-2 mb-4">
                                    <span className="text-2xl font-extrabold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                                        ${product.price.toFixed(2)}
                                    </span>
                                    {/* You can add original price here if you have that data */}
                                    {/* <span className="text-sm text-gray-400 line-through">$99.99</span> */}
                                </div>

                                {/* Add to Cart Button */}
                                <button
                                    onClick={() => {
                                        addToCart(product);
                                        alert('Added to cart! ✓');
                                    }}
                                    disabled={product.stock === 0}
                                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 text-white py-2.5 rounded-xl font-bold hover:from-pink-600 hover:to-purple-700 transition-all disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                                >
                                    <FiShoppingCart />
                                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* View All Link */}
                <div className="text-center">
                    <Link
                        to="/products?tagCategory=Crazy Deals"
                        className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-600 to-purple-600 text-white px-8 py-3 rounded-full font-bold hover:from-pink-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                        View All Crazy Deals
                        <span className="text-xl">→</span>
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default CrazyDeals;
