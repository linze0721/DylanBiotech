import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { getProducts } from '../api/productAPI';
import type { Product } from '../types/product';
import { FiShoppingCart, FiEye, FiHeart, FiFilter } from 'react-icons/fi';
import { Layout } from '@/components/layout/Layout';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import ProductFilters from '../components/filters/ProductFilters';

const Products: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();

    // URL parameters
    const tagCategoryParam = searchParams.get('tagCategory');
    const mainCategoryParam = searchParams.get('mainCategory');
    const subCategoryParam = searchParams.get('subCategory');

    // State
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    // Filter states
    const [selectedTagCategories, setSelectedTagCategories] = useState<string[]>([]);
    const [selectedMainCategory, setSelectedMainCategory] = useState('');
    const [selectedSubCategory, setSelectedSubCategory] = useState('');

    // Initialize filters from URL
    useEffect(() => {
        if (tagCategoryParam) {
            setSelectedTagCategories([tagCategoryParam]);
        }
        if (mainCategoryParam) {
            setSelectedMainCategory(mainCategoryParam);
        }
        if (subCategoryParam) {
            setSelectedSubCategory(subCategoryParam);
        }
    }, []);

    // Fetch products when filters change
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                setLoading(true);
                setError(null);

                const params: any = {};

                // Tag category filter
                if (selectedTagCategories.length > 0) {
                    params.tagCategory = selectedTagCategories[0]; // Backend supports one at a time
                }

                // Main category filter
                if (selectedMainCategory) {
                    params.category = selectedMainCategory;
                }

                // Sub category filter (overrides main category)
                if (selectedSubCategory) {
                    params.category = selectedSubCategory;
                }

                const data = await getProducts(params);
                setProducts(data);
            } catch (err) {
                setError('Failed to load products. Please try again later.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        // Immediate fetch on filter change (no debounce)
        const debounceTimer = setTimeout(() => {
            fetchProducts();
        }, 0);
        return () => clearTimeout(debounceTimer);
    }, [selectedTagCategories, selectedMainCategory, selectedSubCategory]);

    // Update URL when filters change
    useEffect(() => {
        const params = new URLSearchParams();
        if (selectedTagCategories.length > 0) {
            params.set('tagCategory', selectedTagCategories[0]);
        }
        if (selectedMainCategory && !selectedSubCategory) {
            params.set('mainCategory', selectedMainCategory);
        }
        if (selectedSubCategory) {
            params.set('subCategory', selectedSubCategory);
        }

        const queryString = params.toString();
        navigate(`/products${queryString ? `?${queryString}` : ''}`, { replace: true });
    }, [selectedTagCategories, selectedMainCategory, selectedSubCategory, navigate]);

    const handleClearFilters = () => {
        setSelectedTagCategories([]);
        setSelectedMainCategory('');
        setSelectedSubCategory('');
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center min-h-screen bg-gray-50">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mx-auto mb-4"></div>
                        <p className="text-gray-600 text-lg">Loading products...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout>
                <div className="flex justify-center items-center min-h-screen bg-gray-50">
                    <div className="text-center text-red-600">
                        <p className="text-xl font-semibold">{error}</p>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout surfaceHeight={80}>
            <div className="min-h-screen bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">Products</h1>
                        <p className="text-gray-600">
                            {products.length} {products.length === 1 ? 'product' : 'products'} found
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
                        {/* Desktop Filters Sidebar - Sticky */}
                        <aside className="hidden lg:block">
                            <div>
                                <ProductFilters
                                    selectedTagCategories={selectedTagCategories}
                                    selectedMainCategory={selectedMainCategory}
                                    selectedSubCategory={selectedSubCategory}
                                    onTagCategoryChange={setSelectedTagCategories}
                                    onMainCategoryChange={setSelectedMainCategory}
                                    onSubCategoryChange={setSelectedSubCategory}
                                    onClearFilters={handleClearFilters}
                                />
                            </div>
                        </aside>

                        {/* Mobile Filter Button */}
                        <button
                            onClick={() => setMobileFiltersOpen(true)}
                            className="lg:hidden fixed bottom-6 right-6 bg-indigo-600 text-white p-4 rounded-full shadow-lg z-10 hover:bg-indigo-700 transition-colors"
                        >
                            <FiFilter className="text-2xl" />
                        </button>

                        {/* Mobile Filters Modal */}
                        {mobileFiltersOpen && (
                            <div className="lg:hidden fixed inset-0 z-50 flex">
                                <div
                                    className="absolute inset-0 bg-black bg-opacity-50"
                                    onClick={() => setMobileFiltersOpen(false)}
                                />
                                <div className="relative ml-auto w-full max-w-sm bg-white h-full overflow-y-auto p-6">
                                    <ProductFilters
                                        selectedTagCategories={selectedTagCategories}
                                        selectedMainCategory={selectedMainCategory}
                                        selectedSubCategory={selectedSubCategory}
                                        onTagCategoryChange={setSelectedTagCategories}
                                        onMainCategoryChange={setSelectedMainCategory}
                                        onSubCategoryChange={setSelectedSubCategory}
                                        onClearFilters={handleClearFilters}
                                    />
                                    <button
                                        onClick={() => setMobileFiltersOpen(false)}
                                        className="mt-4 w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors"
                                    >
                                        View Results
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Products Grid */}
                        <main className="flex-1">
                            {products.length === 0 ? (
                                <div className="text-center py-16 bg-white rounded-2xl shadow-md">
                                    <p className="text-gray-500 text-lg">No products found matching your filters.</p>
                                    <button
                                        onClick={handleClearFilters}
                                        className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
                                    >
                                        Clear all filters
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                                    {products.map((product) => (
                                        <div
                                            key={product._id}
                                            className="group bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
                                        >
                                            {/* Wishlist Button */}
                                            <div className="relative">
                                                <button
                                                    onClick={() => toggleWishlist(product)}
                                                    className="absolute top-3 right-3 z-10 bg-white p-2 rounded-full shadow-md hover:scale-110 transition-transform"
                                                >
                                                    <FiHeart
                                                        className={`text-lg ${isInWishlist(product._id) ? 'fill-red-500 text-red-500' : 'text-gray-600'}`}
                                                    />
                                                </button>

                                                {/* Product Image */}
                                                <Link to={`/products/${product._id}`} className="block relative aspect-square bg-gray-100">
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                                    />
                                                </Link>
                                            </div>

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
                                                    <span className="text-2xl font-bold text-gray-900">
                                                        ${product.price.toFixed(2)}
                                                    </span>
                                                </div>

                                                {/* Actions */}
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => {
                                                            addToCart(product);
                                                            alert('Added to cart! ✓');
                                                        }}
                                                        disabled={product.stock === 0}
                                                        className="flex-1 bg-indigo-600 text-white py-2.5 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                                    >
                                                        <FiShoppingCart />
                                                        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                                                    </button>
                                                    <Link
                                                        to={`/products/${product._id}`}
                                                        className="bg-gray-100 text-gray-700 p-2.5 rounded-lg hover:bg-gray-200 transition-colors flex items-center justify-center"
                                                    >
                                                        <FiEye className="text-xl" />
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </main>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Products;
