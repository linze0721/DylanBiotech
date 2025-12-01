import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import { FiFilter } from 'react-icons/fi';
import { Layout } from '@/components/layout/Layout';
import ProductFilters from '../components/filters/ProductFilters';
import { ProductCard } from '../components/common/ProductCard';

const Products: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // Filter states
    const [selectedTagCategories, setSelectedTagCategories] = useState<string[]>([]);
    const [selectedMainCategory, setSelectedMainCategory] = useState('');
    const [selectedSubCategory, setSelectedSubCategory] = useState('');
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    // Initialize filters from URL parameters
    useEffect(() => {
        const tag = searchParams.get('tagCategory');
        if (tag) {
            setSelectedTagCategories([tag]);
        }
        const main = searchParams.get('mainCategory');
        if (main) {
            setSelectedMainCategory(main);
        }
        const sub = searchParams.get('subCategory');
        if (sub) {
            setSelectedSubCategory(sub);
        }
        const cat = searchParams.get('category');
        if (cat) {
            // Prefer category param for main category filter
            setSelectedMainCategory(cat);
        }
    }, []);

    // Build filter params for React Query
    const filters = useMemo(() => {
        const params: any = {};

        // Tag category filter
        if (selectedTagCategories.length > 0) {
            params.tagCategory = selectedTagCategories[0];
        }

        // Main category filter
        if (selectedMainCategory) {
            params.category = selectedMainCategory;
        }

        // Sub category filter (overrides main category)
        if (selectedSubCategory) {
            params.category = selectedSubCategory;
        }

        return params;
    }, [selectedTagCategories, selectedMainCategory, selectedSubCategory]);

    // Fetch products using React Query
    const { data: products = [], isLoading: loading, error } = useProducts(filters);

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
                        <p className="text-xl font-semibold">Failed to load products. Please try again later.</p>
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
                                        <ProductCard
                                            key={product._id}
                                            product={product}
                                            variant="default"
                                        />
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
