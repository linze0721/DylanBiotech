import { useState, useEffect, useCallback } from 'react';
import { listProducts, deleteProduct, bulkProductOperations, type Product, type ListProductsParams } from '../services/productApi';
import { listCategories, type Category } from '../services/categoryApi';

export interface UseProductsOptions {
    initialLowStock?: boolean;
}

export function useProducts(options: UseProductsOptions = {}) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Pagination
    const [page, setPage] = useState(1);
    const [limit] = useState(10);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    // Filters
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const [selectedBrand, setSelectedBrand] = useState('');
    const [featuredFilter, setFeaturedFilter] = useState<boolean | null>(null);

    // Dropdown data
    const [categories, setCategories] = useState<Category[]>([]);
    const [brands, setBrands] = useState<string[]>([]);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isBulkLoading, setIsBulkLoading] = useState(false);

    // Debounce search term
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Load categories for filter
    useEffect(() => {
        async function loadCategoriesData() {
            try {
                const cats = await listCategories();
                setCategories(cats);
            } catch (err) {
                console.error('Failed to load categories:', err);
            }
        }
        loadCategoriesData();
    }, []);

    // Extract unique brands from products and merge with existing ones
    useEffect(() => {
        if (products.length > 0) {
            const uniqueBrands = [...new Set(products.map(p => p.brand))].filter(Boolean).sort();
            setBrands(prevBrands => {
                // Merge to avoid losing brands when products are filtered
                const mergedBrands = [...new Set([...prevBrands, ...uniqueBrands])].sort();
                const newBrandsJSON = JSON.stringify(mergedBrands);
                const prevBrandsJSON = JSON.stringify(prevBrands);
                return newBrandsJSON !== prevBrandsJSON ? mergedBrands : prevBrands;
            });
        }
    }, [products]);

    const loadProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const params: ListProductsParams = {
                page,
                limit,
                ...(selectedCategory && { category: selectedCategory }),
                ...(selectedBrand && { brand: selectedBrand }),
                ...(featuredFilter !== null && { featured: featuredFilter }),
                ...(debouncedSearchTerm && { search: debouncedSearchTerm }),
                ...(options.initialLowStock && { lowStock: true }),
            };

            const response = await listProducts(params);
            setProducts(response.products);
            setTotal(response.total);
            setTotalPages(response.totalPages);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load products';
            setError(errorMessage);
            console.error('Error loading products:', err);
        } finally {
            setLoading(false);
        }
    }, [page, limit, selectedCategory, selectedBrand, featuredFilter, debouncedSearchTerm]);

    // Reset page when filters change
    useEffect(() => {
        setPage(1);
    }, [debouncedSearchTerm, selectedCategory, selectedBrand, featuredFilter]);

    // Load products
    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    const handleDeleteProduct = async (id: string, name: string) => {
        if (!window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
            return;
        }

        try {
            setDeletingId(id);
            await deleteProduct(id);
            // Reload products
            await loadProducts();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to delete product';
            alert(errorMessage);
        } finally {
            setDeletingId(null);
        }
    };

    const handleSelectProduct = (id: string, selected: boolean) => {
        if (selected) {
            setSelectedIds(prev => [...prev, id]);
        } else {
            setSelectedIds(prev => prev.filter(pId => pId !== id));
        }
    };

    const handleSelectAll = (selected: boolean) => {
        if (selected) {
            setSelectedIds(products.map(p => p._id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleBulkAction = async (action: 'delete' | 'activate' | 'deactivate') => {
        if (selectedIds.length === 0) return;

        if (action === 'delete' && !window.confirm(`Are you sure you want to delete ${selectedIds.length} products?`)) {
            return;
        }

        try {
            setIsBulkLoading(true);
            await bulkProductOperations(selectedIds, action);
            setSelectedIds([]);
            await loadProducts();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Bulk action failed';
            alert(errorMessage);
        } finally {
            setIsBulkLoading(false);
        }
    };

    const handleClearFilters = () => {
        setSelectedCategory('');
        setSelectedBrand('');
        setFeaturedFilter(null);
        setSearchTerm('');
        setPage(1);
    };

    const hasActiveFilters = Boolean(selectedCategory || selectedBrand || featuredFilter !== null || searchTerm);

    return {
        products,
        loading,
        error,
        page,
        limit,
        total,
        totalPages,
        setPage,
        searchTerm,
        setSearchTerm,
        selectedCategory,
        setSelectedCategory,
        selectedBrand,
        setSelectedBrand,
        featuredFilter,
        setFeaturedFilter,
        categories,
        brands,
        deletingId,
        handleDeleteProduct,
        handleClearFilters,
        hasActiveFilters,
        refreshProducts: loadProducts,
        // Bulk Actions
        selectedIds,
        handleSelectProduct,
        handleSelectAll,
        handleBulkAction,
        isBulkLoading
    };
}
