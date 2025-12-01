import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiEye } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import type { Product } from '../../types/product';
import { GradientButton } from './GradientButton';

interface ProductCardProps {
    product: Product;
    variant?: 'default' | 'crazy_deal' | 'compact';
    showHeart?: boolean;
    className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
    product,
    variant = 'default',
    showHeart = true,
    className = '',
}) => {
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();

    const isCrazyDeal = variant === 'crazy_deal';
    const isDefault = variant === 'default';

    return (
        <div
            className={`group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-2 relative flex flex-col h-full ${className}`}
        >
            {/* Badges */}
            {isCrazyDeal && (
                <div className="absolute top-3 right-3 z-10 bg-gradient-to-r from-red-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg animate-bounce">
                    HOT DEAL
                </div>
            )}

            {/* Stock Badge for low stock */}
            {!isCrazyDeal && product.stock < 10 && product.stock > 0 && (
                <div className="absolute top-3 left-3 z-10 bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-semibold shadow-sm">
                    Only {product.stock} left!
                </div>
            )}

            {/* Discount Badge */}
            {product.discountPercentage && !isCrazyDeal && (
                <div className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold shadow-md">
                    {product.discountPercentage}% OFF
                </div>
            )}

            {/* Wishlist Button */}
            {showHeart && (
                <button
                    onClick={(e) => {
                        e.preventDefault();
                        toggleWishlist(product);
                    }}
                    className={`absolute z-10 bg-white p-2 rounded-full shadow-md hover:scale-110 transition-transform ${isCrazyDeal ? 'top-3 left-3' : 'top-3 right-3'
                        }`}
                >
                    <FiHeart
                        className={`text-lg ${isInWishlist(product._id) ? 'fill-pink-500 text-pink-500' : 'text-gray-600'}`}
                    />
                </button>
            )}

            {/* Product Image */}
            <Link to={`/products/${product._id}`} className="block relative aspect-square bg-gray-100 overflow-hidden">
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                />
                {/* Overlay on hover for default cards */}
                {isDefault && (
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                )}
            </Link>

            {/* Product Info */}
            <div className={`flex flex-col flex-grow ${isCrazyDeal ? 'p-2' : 'p-2.5'}`}>
                <div className="text-[10px] text-indigo-600 font-semibold mb-0.5 uppercase tracking-wide">{product.brand}</div>
                <Link
                    to={`/products/${product._id}`}
                    className={`font-bold text-gray-900 hover:text-indigo-600 block mb-0.5 line-clamp-2 transition-colors ${isCrazyDeal ? 'text-xs min-h-[1.75rem]' : 'text-xs min-h-[2rem]'}`}
                >
                    {product.name}
                </Link>


                {/* Crazy Deal Specific: Show Discount and Pricing */}
                {isCrazyDeal && (
                    <div className="mt-auto pt-1 space-y-1">
                        {/* Discount Badge and Original Price */}
                        {product.discountPercentage && product.discountPercentage > 0 && (
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-block bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded">
                                    {product.discountPercentage}% OFF
                                </span>
                                {product.originalPrice && (
                                    <span className="text-xs text-gray-400 line-through">
                                        ₹{product.originalPrice.toFixed(2)}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Final Price - Large and Attractive */}
                        <div className="flex items-baseline gap-1">
                            <span className="text-2xl font-black bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
                                ₹{product.price.toFixed(2)}
                            </span>
                            {product.originalPrice && product.discountPercentage && product.discountPercentage > 0 && (
                                <span className="text-[9px] font-semibold text-green-600">
                                    Save ₹{(product.originalPrice - product.price).toFixed(0)}
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Price - Hidden for Crazy Deals */}
                {!isCrazyDeal && (
                    <div className="mb-1.5 mt-auto">
                        {/* Show discount badge if exists */}
                        {product.discountPercentage && product.discountPercentage > 0 && (
                            <div className="flex items-center gap-1 mb-1">
                                <span className="inline-block bg-red-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                                    {product.discountPercentage}% OFF
                                </span>
                                {product.originalPrice && (
                                    <span className="text-[9px] text-green-600 font-semibold">
                                        Save ₹{(product.originalPrice - product.price).toFixed(0)}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Price display */}
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-lg font-extrabold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                                ₹{product.price.toFixed(2)}
                            </span>
                            {product.originalPrice && product.discountPercentage && product.discountPercentage > 0 && (
                                <span className="text-xs text-gray-400 line-through">
                                    ₹{product.originalPrice.toFixed(2)}
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Actions - Hidden for Crazy Deals */}
                {!isCrazyDeal && (
                    <div className="flex gap-1.5 mt-auto">
                        <GradientButton
                            onClick={() => {
                                addToCart(product);
                                alert('Added to cart! ✓');
                            }}
                            disabled={product.stock === 0}
                            gradient="secondary"
                            sx={{
                                flex: 1,
                                py: 0.5,
                                fontSize: '0.75rem',
                                minHeight: '32px'
                            }}
                        >
                            <FiShoppingCart className="text-sm mr-1.5" />
                            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </GradientButton>
                        <Link
                            to={`/products/${product._id}`}
                            className="bg-gray-100 text-gray-700 p-1.5 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center shadow-sm hover:shadow-md"
                        >
                            <FiEye className="text-base" />
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};
