import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { Layout } from '@/modules/core/components/layout/Layout';
import { FiHeart, FiShoppingCart, FiTrash2, FiPackage } from 'react-icons/fi';

const Wishlist: React.FC = () => {
    const { items, removeFromWishlist, clearWishlist } = useWishlistStore();
    const addToCart = useCartStore((state) => state.addToCart);

    const handleAddToCart = (product: any) => {
        addToCart(product);
        // Optional: remove from wishlist after adding to cart
        // removeFromWishlist(product._id);
    };

    if (items.length === 0) {
        return (
            <Layout surfaceHeight={80}>
                <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
                    <div className="text-center">
                        <FiHeart className="mx-auto text-gray-400 text-6xl mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
                        <p className="text-gray-600 mb-8">Start adding products you love!</p>
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            Browse Products <FiPackage />
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout surfaceHeight={80}>
            <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">My Wishlist ({items.length} items)</h1>
                        <button
                            onClick={() => {
                                if (window.confirm('Are you sure you want to clear your wishlist?')) {
                                    clearWishlist();
                                }
                            }}
                            className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-2"
                        >
                            <FiTrash2 /> Clear Wishlist
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {items.map((item: any) => (
                            <div
                                key={item.product._id}
                                className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
                            >
                                {/* Product Image */}
                                <Link to={`/products/${item.product._id}`} className="block relative aspect-square bg-gray-100">
                                    <img
                                        src={item.product.image}
                                        alt={item.product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    {item.product.stock === 0 && (
                                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                            <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                                                Out of Stock
                                            </span>
                                        </div>
                                    )}
                                </Link>

                                {/* Product Info */}
                                <div className="p-4">
                                    <div className="text-xs text-indigo-600 font-medium mb-1">{item.product.brand}</div>
                                    <Link
                                        to={`/products/${item.product._id}`}
                                        className="text-lg font-semibold text-gray-900 hover:text-indigo-600 block mb-2 line-clamp-2"
                                    >
                                        {item.product.name}
                                    </Link>
                                    <p className="text-xl font-bold text-gray-900 mb-4">₹{item.product.price.toFixed(2)}</p>

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleAddToCart(item.product)}
                                            disabled={item.product.stock === 0}
                                            className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                                        >
                                            <FiShoppingCart /> Add to Cart
                                        </button>
                                        <button
                                            onClick={() => removeFromWishlist(item.product._id)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        >
                                            <FiTrash2 />
                                        </button>
                                    </div>

                                    <p className="text-xs text-gray-500 mt-2">
                                        Added {new Date(item.addedAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Wishlist;
