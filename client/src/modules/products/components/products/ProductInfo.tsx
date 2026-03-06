import React from 'react';
import { FiShoppingCart, FiCheck, FiTruck, FiShield, FiHeart } from 'react-icons/fi';
import { VariantSelector } from './VariantSelector';
import type { ProductVariant } from '@/types/product';

interface ProductInfoProps {
    product: {
        _id: string;
        brand?: string;
        name: string;
        description: string;
        image: string;
        sizeChart?: string;
    };
    variants: ProductVariant[];
    selectedVariant: ProductVariant | null;
    currentPrice: number;
    currentOriginalPrice?: number;
    currentDiscountPercentage?: number;
    currentStock: number;
    quantity: number;
    isInWishlist: (id: string) => boolean;
    onVariantChange: (variant: ProductVariant) => void;
    onQuantityChange: (quantity: number) => void;
    onAddToCart: () => void;
    onToggleWishlist: () => void;
    onSizeGuideOpen: () => void;
}

export const ProductInfo: React.FC<ProductInfoProps> = ({
    product,
    variants,
    selectedVariant,
    currentPrice,
    currentOriginalPrice,
    currentDiscountPercentage,
    currentStock,
    quantity,
    isInWishlist,
    onVariantChange,
    onQuantityChange,
    onAddToCart,
    onToggleWishlist,
    onSizeGuideOpen,
}) => {
    return (
        <div className="p-8 lg:p-12 flex flex-col">
            <div className="mb-auto">
                <div className="text-sm text-indigo-600 font-bold tracking-wide uppercase mb-2">
                    {product.brand}
                </div>
                <h1 className="text-4xl font-black text-rich-gradient mb-4 tracking-tight">{product.name}</h1>

                <div className="flex items-start gap-4 mb-6">
                    <div className="flex flex-col flex-1">
                        {/* Discount Badge and Savings */}
                        {currentDiscountPercentage && currentDiscountPercentage > 0 && (
                            <div className="flex items-center gap-2 mb-2">
                                <span className="inline-block bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                                    {currentDiscountPercentage}% OFF
                                </span>
                                {currentOriginalPrice && (
                                    <span className="text-green-600 font-semibold text-sm">
                                        You save ₹{(currentOriginalPrice - currentPrice).toFixed(2)}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Price Display */}
                        <div className="flex items-baseline gap-3">
                            <div className="text-4xl font-black text-indigo-700">
                                ₹{currentPrice.toFixed(2)}
                            </div>
                            {currentOriginalPrice && currentDiscountPercentage && currentDiscountPercentage > 0 && (
                                <div className="text-xl text-gray-400 line-through">
                                    ₹{currentOriginalPrice.toFixed(2)}
                                </div>
                            )}
                        </div>

                        {/* Price per unit or additional info */}
                        <div className="text-xs text-gray-500 mt-1">
                            (Inclusive of all taxes)
                        </div>
                    </div>
                    {currentStock > 0 ? (
                        <div className="flex items-center text-green-600 text-sm font-medium bg-green-50 px-3 py-1 rounded-full h-fit">
                            <FiCheck className="mr-1" /> In Stock
                        </div>
                    ) : (
                        <div className="text-red-600 text-sm font-medium bg-red-50 px-3 py-1 rounded-full h-fit">
                            Out of Stock
                        </div>
                    )}
                </div>

                <div className="prose prose-sm text-gray-600 mb-8">
                    <p>{product.description}</p>
                </div>

                {variants.length > 0 && (
                    <div className="mb-6">
                        <div className="flex justify-between items-end mb-2">
                            <h3 className="text-sm font-medium text-gray-900">Select Variant</h3>
                            <button
                                onClick={onSizeGuideOpen}
                                className="text-sm text-indigo-600 hover:text-indigo-800 underline"
                            >
                                Size Guide
                            </button>
                        </div>
                        <VariantSelector
                            variants={variants}
                            selectedVariant={selectedVariant}
                            onVariantChange={onVariantChange}
                            productImage={product.image}
                        />
                    </div>
                )}

                {/* Add to Cart */}
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-32">
                        <label className="sr-only">Quantity</label>
                        <div className="flex items-center border border-gray-300 rounded-lg">
                            <button
                                onClick={() => onQuantityChange(Math.max(1, quantity - 1))}
                                className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-l-lg"
                            >
                                -
                            </button>
                            <input
                                type="number"
                                min="1"
                                max={currentStock}
                                value={quantity}
                                onChange={(e) => onQuantityChange(Math.max(1, parseInt(e.target.value) || 1))}
                                className="w-full text-center py-2 border-x border-gray-300 focus:outline-none"
                            />
                            <button
                                onClick={() => onQuantityChange(Math.min(currentStock, quantity + 1))}
                                className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-r-lg"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={onAddToCart}
                        disabled={currentStock === 0}
                        className="flex-1 bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
                    >
                        <FiShoppingCart />
                        Add to Cart
                    </button>

                    <button
                        onClick={onToggleWishlist}
                        className={`p-3 rounded-lg font-semibold transition-all ${isInWishlist(product._id)
                            ? 'bg-pink-100 text-pink-600 hover:bg-pink-200'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        <FiHeart className={`text-xl ${isInWishlist(product._id) ? 'fill-current' : ''}`} />
                    </button>
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 gap-4 pt-8 border-t border-gray-200">
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                            <FiTruck className="text-xl" />
                        </div>
                        <div>
                            <h4 className="font-medium text-gray-900">Fast Delivery</h4>
                            <p className="text-xs text-gray-500 mt-1">Ships within 24 hours</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3">
                        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                            <FiShield className="text-xl" />
                        </div>
                        <div>
                            <h4 className="font-medium text-gray-900">Quality Guarantee</h4>
                            <p className="text-xs text-gray-500 mt-1">Verified authentic products</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
