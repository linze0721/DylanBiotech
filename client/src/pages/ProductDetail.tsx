import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProduct, useProductVariants } from '../hooks/useProduct';
import type { ProductVariant } from '../types/product';
import { FiShoppingCart, FiArrowLeft, FiCheck, FiStar, FiTruck, FiShield, FiHeart } from 'react-icons/fi';
import { Layout } from '@/components/layout/Layout';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { VariantSelector } from '../components/products/VariantSelector';

const ProductDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();

    // Fetch product and variants using React Query
    const { data: product, isLoading: productLoading, error: productError } = useProduct(id);
    const { data: variants = [], isLoading: variantsLoading } = useProductVariants(id);

    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [activeImage, setActiveImage] = useState<string>('');
    const [quantity, setQuantity] = useState(1);

    // Set active image when product loads
    useEffect(() => {
        if (product) {
            setActiveImage(product.image);
        }
    }, [product]);

    // Select first variant when variants load
    useEffect(() => {
        if (variants.length > 0) {
            setSelectedVariant(variants[0]);
            if (variants[0].image) {
                setActiveImage(variants[0].image);
            }
        }
    }, [variants]);

    const handleVariantChange = (variant: ProductVariant) => {
        setSelectedVariant(variant);
        if (variant.image) {
            setActiveImage(variant.image);
        }
    };

    const handleAddToCart = () => {
        if (!product) return;
        addToCart(product, selectedVariant || undefined, quantity);
        alert(`Added ${quantity} item(s) to cart ✓`);
    };

    const handleToggleWishlist = () => {
        if (!product) return;
        toggleWishlist(product);
        alert(isInWishlist(product._id) ? 'Removed from wishlist!' : 'Added to wishlist ♥');
    };

    const loading = productLoading || variantsLoading;

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (productError || !product) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <div className="text-red-600 text-xl font-semibold mb-4">
                    {productError?.message || 'Product not found'}
                </div>
                <Link to="/products" className="text-indigo-600 hover:text-indigo-800 flex items-center gap-2">
                    <FiArrowLeft /> Back to Products
                </Link>
            </div>
        );
    }

    const currentPrice = selectedVariant ? selectedVariant.price : product.price;
    const currentOriginalPrice = selectedVariant ? selectedVariant.originalPrice : product.originalPrice;
    const currentDiscountPercentage = selectedVariant ? selectedVariant.discountPercentage : product.discountPercentage;
    const currentStock = selectedVariant ? selectedVariant.stock : product.stock;
    const allImages = [product.image, ...(product.images || [])].filter(Boolean);

    return (

        <Layout surfaceHeight={80}>
            <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <nav className="flex mb-8 text-sm text-gray-500">
                        <Link to="/" className="hover:text-indigo-600">Home</Link>
                        <span className="mx-2">/</span>
                        <Link to="/products" className="hover:text-indigo-600">Products</Link>
                        <span className="mx-2">/</span>
                        <span className="text-gray-900 font-medium">{product.name}</span>
                    </nav>

                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                            {/* Image Gallery */}
                            <div className="p-8 bg-gray-50">
                                {/* Desktop/Laptop: Side-by-side layout */}
                                <div className="hidden lg:flex gap-4">
                                    {/* Thumbnail images - Left side */}
                                    {allImages.length > 1 && (
                                        <div className="flex flex-col gap-3 w-20">
                                            {allImages.map((img, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => setActiveImage(img)}
                                                    className={`aspect-square rounded-lg border-2 overflow-hidden transition-all ${activeImage === img
                                                            ? 'border-indigo-600 ring-2 ring-indigo-200'
                                                            : 'border-gray-200 hover:border-indigo-300'
                                                        }`}
                                                >
                                                    <img src={img} alt="" className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Main image - Right side */}
                                    <div className="flex-1 aspect-square bg-white rounded-xl overflow-hidden shadow-sm relative">
                                        <img
                                            src={activeImage}
                                            alt={product.name}
                                            className="w-full h-full object-contain"
                                        />
                                        {product.featured && (
                                            <div className="absolute top-4 right-4 bg-yellow-400 text-white p-2 rounded-full shadow-sm">
                                                <FiStar className="text-xl fill-current" />
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Mobile/Tablet: Stacked layout */}
                                <div className="lg:hidden">
                                    <div className="aspect-square bg-white rounded-xl overflow-hidden shadow-sm mb-4 relative">
                                        <img
                                            src={activeImage}
                                            alt={product.name}
                                            className="w-full h-full object-contain"
                                        />
                                        {product.featured && (
                                            <div className="absolute top-4 right-4 bg-yellow-400 text-white p-2 rounded-full shadow-sm">
                                                <FiStar className="text-xl fill-current" />
                                            </div>
                                        )}
                                    </div>

                                    {allImages.length > 1 && (
                                        <div className="grid grid-cols-5 gap-2">
                                            {allImages.map((img, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => setActiveImage(img)}
                                                    className={`aspect-square rounded-lg border-2 overflow-hidden ${activeImage === img ? 'border-indigo-600' : 'border-transparent'
                                                        }`}
                                                >
                                                    <img src={img} alt="" className="w-full h-full object-cover" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Product Info */}
                            <div className="p-8 lg:p-12 flex flex-col">
                                <div className="mb-auto">
                                    <div className="text-sm text-indigo-600 font-bold tracking-wide uppercase mb-2">
                                        {product.brand}
                                    </div>
                                    <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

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
                                                <div className="text-4xl font-black bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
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

                                    {/* Variants - Amazon Style */}
                                    {variants.length > 0 && (
                                        <VariantSelector
                                            variants={variants}
                                            selectedVariant={selectedVariant}
                                            onVariantChange={handleVariantChange}
                                            productImage={product.image}
                                        />
                                    )}

                                    {/* Add to Cart */}
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-32">
                                            <label className="sr-only">Quantity</label>
                                            <div className="flex items-center border border-gray-300 rounded-lg">
                                                <button
                                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-l-lg"
                                                >
                                                    -
                                                </button>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    max={currentStock}
                                                    value={quantity}
                                                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                                    className="w-full text-center py-2 border-x border-gray-300 focus:outline-none"
                                                />
                                                <button
                                                    onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
                                                    className="px-3 py-2 text-gray-600 hover:bg-gray-100 rounded-r-lg"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>

                                        <button
                                            onClick={handleAddToCart}
                                            disabled={currentStock === 0}
                                            className="flex-1 bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            <FiShoppingCart />
                                            Add to Cart
                                        </button>

                                        <button
                                            onClick={handleToggleWishlist}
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
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default ProductDetail;
