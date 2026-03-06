import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProduct, useProductVariants } from '@/modules/products/hooks/useProduct';
import type { ProductVariant } from '@/types/product';
import { FiShoppingCart, FiArrowLeft, FiCheck, FiStar, FiTruck, FiShield, FiHeart } from 'react-icons/fi';
import { Layout } from '@/modules/core/components/layout/Layout';
import { Breadcrumbs } from '@/modules/core/components/Breadcrumbs';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';
import { VariantSelector } from '@/modules/products/components/products/VariantSelector';
import { ReviewList } from '@/modules/products/components/products/ReviewList';
import { ReviewForm } from '@/modules/products/components/products/ReviewForm';
import { ProductRecommendations } from '@/modules/products/components/products/ProductRecommendations';
import SizeGuideModal from '@/modules/products/components/products/SizeGuideModal';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { apiFetch } from '@/utils/apiFetch';

const ProductDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const addToCart = useCartStore((state) => state.addToCart);
    const { toggleWishlist, isInWishlist } = useWishlistStore();
    const { user } = useAuth();

    // Fetch product and variants using React Query
    const { data: product, isLoading: productLoading, error: productError } = useProduct(id);
    const { data: variants = [], isLoading: variantsLoading } = useProductVariants(id);

    const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
    const [activeImage, setActiveImage] = useState<string>('');
    const [quantity, setQuantity] = useState(1);

    // Reviews State
    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(false);
    const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

    const fetchReviews = useCallback(async () => {
        if (!id) return;
        setReviewsLoading(true);
        try {
            const res = await apiFetch(`/reviews/product/${id}`);
            if (res.ok) {
                const response = await res.json();
                setReviews(response.data || []);
            }
        } catch (error) {
            console.error("Failed to fetch reviews", error);
        } finally {
            setReviewsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);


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

        <Layout showSurface={false}>
            <div className="min-h-screen bg-gray-50 pt-[110px] pb-12 px-2">
                <div className="max-w-[1900px] mx-auto">
                    <Breadcrumbs
                        items={[
                            { label: 'Products', href: '/products' },
                            { label: product.name }
                        ]}
                        className="mb-4 pl-4"
                    />

                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                            {/* Image Gallery */}
                            <div className="bg-white pl-3 py-2">
                                {/* Desktop/Laptop: Side-by-side layout */}
                                <div className="hidden lg:flex gap-2">
                                    {/* Thumbnail images - Left side */}
                                    {allImages.length > 1 && (
                                        <div className="flex flex-col gap-2 w-14">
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
                                        {activeImage && (
                                            <img
                                                src={activeImage}
                                                alt={product.name}
                                                className="w-full h-full object-contain"
                                            />
                                        )}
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
                                        {activeImage && (
                                            <img
                                                src={activeImage}
                                                alt={product.name}
                                                className="w-full h-full object-contain"
                                            />
                                        )}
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
                                                    onClick={() => setSizeGuideOpen(true)}
                                                    className="text-sm text-indigo-600 hover:text-indigo-800 underline"
                                                >
                                                    Size Guide
                                                </button>
                                            </div>
                                            <VariantSelector
                                                variants={variants}
                                                selectedVariant={selectedVariant}
                                                onVariantChange={handleVariantChange}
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
                                            className="flex-1 bg-indigo-700 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-800 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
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

                    {/* Product Specifications Sections */}
                    <div className="mt-8 space-y-6">
                        {/* Product Details (Dynamic Specifications) */}
                        {selectedVariant?.specifications && Object.keys(selectedVariant.specifications).length > 0 && (
                            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                                <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                                    <h2 className="text-2xl font-bold text-gray-900">Product Details</h2>
                                </div>
                                <div className="p-8">
                                    <table className="w-full">
                                        <tbody className="divide-y divide-gray-200">
                                            {Object.entries(selectedVariant.specifications).map(([key, value]) => (
                                                value && (
                                                    <tr key={key} className="hover:bg-gray-50 transition-colors">
                                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3 capitalize">
                                                            {key.replace(/([A-Z])/g, ' $1').trim()}
                                                        </td>
                                                        <td className="py-4 px-4 text-sm text-gray-600">{String(value)}</td>
                                                    </tr>
                                                )
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* About This Item / Key Features */}
                        {product.specifications?.keyFeatures && product.specifications.keyFeatures.length > 0 && (
                            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                                <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                                    <h2 className="text-2xl font-bold text-gray-900">About This Item</h2>
                                </div>
                                <div className="p-8">
                                    <ul className="space-y-3">
                                        {product.specifications.keyFeatures.map((feature: string, index: number) => (
                                            <li key={index} className="flex items-start gap-3 text-gray-700">
                                                <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2"></span>
                                                <span className="text-sm leading-relaxed">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        )}

                        {/* Additional Information */}
                        {product.specifications?.additionalInfo && Object.keys(product.specifications.additionalInfo).some(key => product.specifications?.additionalInfo?.[key as keyof typeof product.specifications.additionalInfo]) && (
                            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                                <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                                    <h2 className="text-2xl font-bold text-gray-900">Additional Information</h2>
                                </div>
                                <div className="p-8">
                                    <table className="w-full">
                                        <tbody className="divide-y divide-gray-200">
                                            {product.specifications.additionalInfo.manufacturer && (
                                                <tr className="hover:bg-gray-50 transition-colors">
                                                    <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3 align-top">Manufacturer</td>
                                                    <td className="py-4 px-4 text-sm text-gray-600">{product.specifications.additionalInfo.manufacturer}</td>
                                                </tr>
                                            )}
                                            {product.specifications.additionalInfo.packer && (
                                                <tr className="hover:bg-gray-50 transition-colors">
                                                    <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3 align-top">Packer</td>
                                                    <td className="py-4 px-4 text-sm text-gray-600">{product.specifications.additionalInfo.packer}</td>
                                                </tr>
                                            )}
                                            {product.specifications.additionalInfo.importer && (
                                                <tr className="hover:bg-gray-50 transition-colors">
                                                    <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3 align-top">Importer</td>
                                                    <td className="py-4 px-4 text-sm text-gray-600">{product.specifications.additionalInfo.importer}</td>
                                                </tr>
                                            )}
                                            {product.specifications.additionalInfo.itemWeight && (
                                                <tr className="hover:bg-gray-50 transition-colors">
                                                    <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Item Weight</td>
                                                    <td className="py-4 px-4 text-sm text-gray-600">{product.specifications.additionalInfo.itemWeight}</td>
                                                </tr>
                                            )}
                                            {product.specifications.additionalInfo.dimensions && (
                                                <tr className="hover:bg-gray-50 transition-colors">
                                                    <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Dimensions</td>
                                                    <td className="py-4 px-4 text-sm text-gray-600">{product.specifications.additionalInfo.dimensions}</td>
                                                </tr>
                                            )}
                                            {product.specifications.additionalInfo.netQuantity && (
                                                <tr className="hover:bg-gray-50 transition-colors">
                                                    <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Net Quantity</td>
                                                    <td className="py-4 px-4 text-sm text-gray-600">{product.specifications.additionalInfo.netQuantity}</td>
                                                </tr>
                                            )}
                                            {product.specifications.additionalInfo.genericName && (
                                                <tr className="hover:bg-gray-50 transition-colors">
                                                    <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Generic Name</td>
                                                    <td className="py-4 px-4 text-sm text-gray-600">{product.specifications.additionalInfo.genericName}</td>
                                                </tr>
                                            )}
                                            {product.specifications.additionalInfo.countryOfOrigin && (
                                                <tr className="hover:bg-gray-50 transition-colors">
                                                    <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Country of Origin</td>
                                                    <td className="py-4 px-4 text-sm text-gray-600">{product.specifications.additionalInfo.countryOfOrigin}</td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* YOU MIGHT ALSO LIKE SECTION */}
                        <ProductRecommendations productId={id as string} type="similar" />

                        {/* REVIEWS SECTION */}
                        <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6" id="reviews">
                            <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                                <h2 className="text-2xl font-bold text-gray-900">Customer Reviews</h2>
                            </div>
                            <div className="p-8">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div>
                                        <h3 className="text-lg font-semibold mb-4">Reviews ({reviews.length})</h3>
                                        {reviewsLoading ? (
                                            <div className="animate-pulse flex space-x-4">
                                                <div className="flex-1 space-y-4 py-1">
                                                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                                    <div className="space-y-2">
                                                        <div className="h-4 bg-gray-200 rounded"></div>
                                                        <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <ReviewList reviews={reviews} />
                                        )}
                                    </div>
                                    <div>
                                        {user ? (
                                            <ReviewForm productId={id as string} onReviewSubmitted={fetchReviews} />
                                        ) : (
                                            <div className="bg-gray-50 p-6 rounded-lg text-center">
                                                <p className="mb-4 text-gray-600">Please log in to write a review.</p>
                                                <Link to="/login" className="text-indigo-600 font-semibold hover:underline">
                                                    Log In
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* COMPLETE THE LOOK SECTION */}
                        <ProductRecommendations productId={id as string} type="complementary" />

                    </div>
                </div>
            </div>
            <SizeGuideModal
                open={sizeGuideOpen}
                onClose={() => setSizeGuideOpen(false)}
                image={product.sizeChart}
            />
        </Layout >
    );
};

export default ProductDetail;
