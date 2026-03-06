import React, { useEffect, useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useProducts } from '@/modules/products/hooks/useProducts';
import { FiFilter } from 'react-icons/fi';
import { Layout } from '@/modules/core/components/layout/Layout';
import { Breadcrumbs } from '@/modules/core/components/Breadcrumbs';
import ProductFilters from '@/modules/products/components/filters/ProductFilters';
import { ProductCard } from '@/modules/products/components/common/ProductCard';

const Products: React.FC = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // Filter states
    const [selectedTagCategories, setSelectedTagCategories] = useState<string[]>([]);
    const [selectedMainCategory, setSelectedMainCategory] = useState('');
    const [selectedSubCategory, setSelectedSubCategory] = useState('');
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    // Initialize filters from URL parameters
    useEffect(() => {

        // If we have a search query, we might want to reset other filters or keep them
        // For now, let's allow filtering within search results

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
        const size = searchParams.get('size');
        if (size) {
            setSelectedSize(size);
        }
        const color = searchParams.get('color');
        if (color) {
            setSelectedColor(color);
        }
        const cat = searchParams.get('category');
        if (cat) {
            // Prefer category param for main category filter
            setSelectedMainCategory(cat);
        }
    }, [searchParams]);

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

        // Size filter
        if (selectedSize) {
            params.size = selectedSize;
        }

        // Color filter
        if (selectedColor) {
            params.color = selectedColor;
        }

        // Search filter
        const searchQuery = searchParams.get('q');
        if (searchQuery) {
            params.search = searchQuery;
        }

        return params;
    }, [selectedTagCategories, selectedMainCategory, selectedSubCategory, selectedSize, selectedColor, searchParams]);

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
        if (selectedSize) {
            params.set('size', selectedSize);
        }
        if (selectedColor) {
            params.set('color', selectedColor);
        }

        // Preserve search query
        const currentSearch = searchParams.get('q');
        if (currentSearch) {
            params.set('q', currentSearch);
        }

        const queryString = params.toString();
        // Use replace to prevent history stack buildup while filtering
        // If we are on /search, stay on /search, else we are on /products or came from somewhere else
        const path = window.location.pathname === '/search' ? '/search' : '/products';
        navigate(`${path}${queryString ? `?${queryString}` : ''}`, { replace: true });
    }, [selectedTagCategories, selectedMainCategory, selectedSubCategory, selectedSize, selectedColor, navigate, searchParams]);

    const handleClearFilters = () => {
        setSelectedTagCategories([]);
        setSelectedMainCategory('');
        setSelectedSubCategory('');
        setSelectedSize('');
        setSelectedColor('');
    };

    if (loading) {
        return (
            <Layout showSurface={false}>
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
            <Layout showSurface={false}>
                <div className="flex justify-center items-center min-h-screen bg-gray-50">
                    <div className="text-center text-red-600">
                        <p className="text-xl font-semibold">Failed to load products. Please try again later.</p>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout showSurface={false}>
            {/* Main Container - Fixed Height, No Window Scroll */}
            <div className="h-screen bg-gray-50 pt-[110px] overflow-hidden flex flex-col">
                <div className="max-w-[1900px] mx-auto w-full flex-1 flex flex-col min-h-0 px-2 pb-2">
                    {/* Breadcrumbs - Fixed at top of content area */}
                    <div className="shrink-0">
                        <Breadcrumbs
                            items={[
                                { label: 'Products', href: '/products' },
                                ...(searchParams.get('q') ? [{ label: `Search: "${searchParams.get('q')}"` }] : [])
                            ]}
                            className="mb-4 pl-4"
                        />
                    </div>

                    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8 h-full">
                        {/* Desktop Filters Sidebar - Scrollable */}
                        <aside className="hidden lg:block h-full overflow-y-auto pr-2 custom-scrollbar">
                            <div className="pb-8">
                                <ProductFilters
                                    selectedTagCategories={selectedTagCategories}
                                    selectedMainCategory={selectedMainCategory}
                                    selectedSubCategory={selectedSubCategory}
                                    selectedSize={selectedSize}
                                    selectedColor={selectedColor}
                                    onTagCategoryChange={setSelectedTagCategories}
                                    onMainCategoryChange={setSelectedMainCategory}
                                    onSubCategoryChange={setSelectedSubCategory}
                                    onSizeChange={setSelectedSize}
                                    onColorChange={setSelectedColor}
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
                                        selectedSize={selectedSize}
                                        selectedColor={selectedColor}
                                        onTagCategoryChange={setSelectedTagCategories}
                                        onMainCategoryChange={setSelectedMainCategory}
                                        onSubCategoryChange={setSelectedSubCategory}
                                        onSizeChange={setSelectedSize}
                                        onColorChange={setSelectedColor}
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

                        {/* Products Grid - Scrollable */}
                        <main className="flex-1 h-full overflow-y-auto custom-scrollbar pb-20">
                            {products.length === 0 ? (
                                <div className="text-center py-16 bg-white rounded-2xl shadow-md mx-2">
                                    <p className="text-gray-500 text-lg">No products found matching your filters.</p>
                                    <button
                                        onClick={handleClearFilters}
                                        className="mt-4 text-indigo-600 hover:text-indigo-700 font-medium"
                                    >
                                        Clear all filters
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 px-2">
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
