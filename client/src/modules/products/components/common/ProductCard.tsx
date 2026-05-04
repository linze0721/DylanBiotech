import React from 'react';
import { Link } from 'react-router-dom';
import { FiShoppingCart, FiHeart, FiStar } from 'react-icons/fi';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';
import type { Product } from '@/types/product';
import { GradientButton } from '@dylan/ui';
import { toast } from 'react-hot-toast';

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
    const addToCart = useCartStore((state) => state.addToCart);
    const { toggleWishlist, isInWishlist } = useWishlistStore();

    const isCrazyDeal = variant === 'crazy_deal';
    const isDefault = variant === 'default';

    const prefetchProductDetail = () => {
        import('@/modules/products/pages/ProductDetail');
    };


    return (
        <Link
            to={`/products/${product._id}`}
            onMouseEnter={prefetchProductDetail}
            className={`group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-2 relative flex flex-col h-full ${className}`}
        >
            {/* Badges */}
            {isCrazyDeal && (
                <div className="absolute top-3 right-3 z-10 bg-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md animate-bounce">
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
            {(product.discountPercentage ?? 0) > 0 && !isCrazyDeal && (
                <div className="absolute top-3 left-3 z-10 bg-rose-600 text-white text-xs px-2 py-1 rounded-full font-bold shadow-sm">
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
                        className={`text-lg ${isInWishlist(product._id) ? 'fill-rose-500 text-rose-500' : 'text-gray-400'}`}
                    />
                </button>
            )}

            {/* Product Image */}
            <div className="block relative aspect-square bg-gray-100 overflow-hidden">
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500"
                />
                {/* Overlay on hover for default cards */}
                {isDefault && (
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                )}
            </div>

            {/* Product Info - Compact layout */}
            <div className={`flex flex-col flex-grow ${isCrazyDeal ? 'p-2' : 'p-2'}`}>
                {/* Brand + Rating Row */}
                <div className="flex items-center justify-between">
                    <span className="text-[10px] text-indigo-600 font-semibold uppercase tracking-wide">{product.brand}</span>
                    {/* Star Rating - Right aligned */}
                    <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <FiStar
                                key={star}
                                className={`w-3.5 h-3.5 ${star <= (product.rating || 0)
                                    ? 'fill-amber-400 text-amber-400'
                                    : 'text-gray-300'
                                    }`}
                            />
                        ))}
                        {product.reviews !== undefined && product.reviews > 0 && (
                            <span className="text-[9px] text-gray-500 ml-0.5">({product.reviews})</span>
                        )}
                    </div>
                </div>
                {/* Product Name */}
                <span
                    className={`font-bold text-gray-900 group-hover:text-indigo-600 block line-clamp-1 transition-colors ${isCrazyDeal ? 'text-xs' : 'text-sm'}`}
                >
                    {product.name}
                </span>


                {/* Crazy Deal Specific: Show Discount and Pricing */}
                {isCrazyDeal && (
                    <div className="mt-auto space-y-0.5">
                        {/* Discount Badge and Original Price */}
                        {(product.discountPercentage ?? 0) > 0 && (
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-block bg-rose-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                                    {product.discountPercentage}% OFF
                                </span>
                                {(product.originalPrice ?? 0) > 0 && (
                                    <span className="text-[10px] text-gray-400 line-through">
                                        ₹{product.originalPrice!.toFixed(2)}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Final Price - Large and Attractive */}
                        <div className="flex items-baseline gap-1">
                            <span className="text-xl font-black text-rose-600">
                                ₹{product.price.toFixed(2)}
                            </span>
                            {(product.originalPrice ?? 0) > 0 && (product.discountPercentage ?? 0) > 0 && (
                                <span className="text-[9px] font-semibold text-green-600">
                                    Save ₹{(product.originalPrice! - product.price).toFixed(0)}
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Price - Hidden for Crazy Deals */}
                {!isCrazyDeal && (
                    <div className="mt-auto">
                        {/* Show savings if discount exists */}
                        {(product.discountPercentage ?? 0) > 0 && (product.originalPrice ?? 0) > 0 && (
                            <span className="text-[9px] text-green-600 font-semibold">
                                Save ₹{(product.originalPrice! - product.price).toFixed(0)}
                            </span>
                        )}

                        {/* Price display */}
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-base font-extrabold text-indigo-700">
                                ₹{product.price.toFixed(2)}
                            </span>
                            {(product.originalPrice ?? 0) > 0 && (product.discountPercentage ?? 0) > 0 && (
                                <span className="text-[10px] text-gray-400 line-through">
                                    ₹{product.originalPrice!.toFixed(2)}
                                </span>
                            )}
                        </div>
                    </div>
                )}

                {/* Actions - Compact footer */}
                {!isCrazyDeal && (
                    <div className="flex gap-1 mt-1">
                        <GradientButton
                            onClick={(e) => {
                                e.preventDefault(); // prevent navigation since it's inside a Link
                                addToCart(product);
                                toast.success('Added to cart!');
                            }}
                            disabled={product.stock === 0}
                            gradient="secondary"
                            sx={{
                                flex: 1,
                                py: 0.25,
                                fontSize: '0.7rem',
                                minHeight: '28px'
                            }}
                        >
                            <FiShoppingCart className="text-xs mr-1" />
                            {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                        </GradientButton>
                    </div>
                )}
            </div>
        </Link>
    );
};
