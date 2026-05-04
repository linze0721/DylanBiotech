import { useNavigate } from 'react-router-dom';
import { FiPlus, FiTrash2, FiFilter, FiX, FiAlertCircle, FiStar, FiPackage, FiCheckSquare, FiSquare } from 'react-icons/fi';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { DataTable, Button, ActionButton } from '@dylan/ui';

import AdminPageHeader from '../../components/common/AdminPageHeader';
import AdminSearchInput from '../../components/common/AdminSearchInput';
import AdminFilterSelect from '../../components/common/AdminFilterSelect';
import ProductStockHistory from '../../components/products/ProductStockHistory';
import ProductVariantsModal from '../../components/products/ProductVariantsModal';
import StockAdjustmentDialog from '../../components/product/StockAdjustmentDialog';
import { useProducts } from '../../hooks/useProducts';
import { duplicateProduct } from '../../services/productApi';

export default function Products() {
  const navigate = useNavigate();
  const [showFilters, setShowFilters] = useState(false);

  const {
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
    // Bulk Actions
    selectedIds,
    handleSelectProduct,
    handleSelectAll,
    handleBulkAction,
    isBulkLoading
  } = useProducts();

  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyProduct, setHistoryProduct] = useState<{ id: string; name: string; sku?: string } | null>(null);

  const handleOpenHistory = (id: string, name: string) => {
    setHistoryProduct({ id, name });
    setHistoryModalOpen(true);
  };

  const [variantsModalOpen, setVariantsModalOpen] = useState(false);
  const [variantsProduct, setVariantsProduct] = useState<{ id: string; name: string } | null>(null);

  const handleOpenVariants = (id: string, name: string) => {
    setVariantsProduct({ id, name });
    setVariantsModalOpen(true);
  };

  // Stock Adjustment State
  const [adjustmentDialogOpen, setAdjustmentDialogOpen] = useState(false);
  const [adjustmentProduct, setAdjustmentProduct] = useState<{
    id: string;
    name: string;
    stock: number;
  } | null>(null);

  const handleOpenAdjustment = (product: any) => {
    setAdjustmentProduct({
      id: product._id,
      name: product.name,
      stock: product.stock,
    });
    setAdjustmentDialogOpen(true);
  };

  const handleAdjustmentSuccess = () => {
    // Refresh products list
    window.location.reload();
  };

  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  const handleDuplicateProduct = async (id: string, name: string) => {
    if (!window.confirm(`Duplicate "${name}"? A copy will be created as inactive with 0 stock.`)) return;
    try {
      setDuplicatingId(id);
      const newProduct = await duplicateProduct(id);
      toast.success(`Duplicate created: "${newProduct.name}". Redirecting...`);
      navigate(`/admin/products/${newProduct._id}/edit`);
    } catch (err) {
      console.error('Duplicate failed:', err);
      toast.error('Failed to duplicate product. Please try again.');
    } finally {
      setDuplicatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Products"
        description="Manage all your products"
        action={
          <Button
            onClick={() => navigate('/admin/products/new')}
            leftIcon={<FiPlus className="text-lg" />}
          >
            Add Product
          </Button>
        }
      />

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4">
          <div className="flex items-center gap-3">
            <FiAlertCircle className="text-red-600 text-xl" />
            <div>
              <h3 className="text-red-900 font-semibold">Error</h3>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-primary text-white p-4 rounded-xl flex items-center justify-between shadow-lg animate-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <span className="font-semibold">{selectedIds.length} selected</span>
            <Button
              variant="ghost"
              onClick={() => handleSelectAll(false)}
              className="text-sm underline opacity-80 hover:opacity-100 min-h-0 h-auto p-0 border-none hover:bg-transparent"
            >
              Clear selection
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => handleBulkAction('activate')}
              disabled={isBulkLoading}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white min-h-0 h-auto border-none"
            >
              Activate
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleBulkAction('deactivate')}
              disabled={isBulkLoading}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white min-h-0 h-auto border-none"
            >
              Deactivate
            </Button>
            <Button
              onClick={() => handleBulkAction('delete')}
              disabled={isBulkLoading}
              className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white min-h-0 h-auto border-none flex items-center gap-2"
            >
              {isBulkLoading ? 'Processing...' : (
                <>
                  <FiTrash2 /> Delete
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="bg-surface rounded-xl border border-border-subtle shadow-sm p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <AdminSearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search products by name, brand, or description..."
              sx={{ flex: 1 }}
            />
          </div>

          {/* Filter Toggle */}
          <Button
            variant={showFilters || hasActiveFilters ? 'outline' : 'secondary'}
            onClick={() => setShowFilters(!showFilters)}
            leftIcon={<FiFilter className="text-lg" />}
          >
            Filters
            {hasActiveFilters && (
              <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full ml-2">
                {[selectedCategory, selectedBrand, featuredFilter !== null, searchTerm].filter(Boolean).length}
              </span>
            )}
          </Button>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              onClick={handleClearFilters}
              leftIcon={<FiX className="text-lg" />}
            >
              Clear
            </Button>
          )}
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-border-subtle grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Category Filter */}
            <AdminFilterSelect
              value={selectedCategory}
              label="Category"
              onChange={(value) => {
                setSelectedCategory(value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All Categories' },
                ...categories.map((cat) => ({ value: cat._id, label: cat.name })),
              ]}
              fullWidth
            />

            {/* Brand Filter */}
            <AdminFilterSelect
              value={selectedBrand}
              label="Brand"
              onChange={(value) => {
                setSelectedBrand(value);
                setPage(1);
              }}
              options={[
                { value: '', label: 'All Brands' },
                ...brands.map((brand) => ({ value: brand, label: brand })),
              ]}
              fullWidth
            />

            {/* Featured Filter */}
            <AdminFilterSelect
              value={featuredFilter === null ? '' : featuredFilter.toString()}
              label="Featured"
              onChange={(value) => {
                setFeaturedFilter(value === '' ? null : value === 'true');
                setPage(1);
              }}
              options={[
                { value: '', label: 'All Products' },
                { value: 'true', label: 'Featured Only' },
                { value: 'false', label: 'Not Featured' },
              ]}
              fullWidth
            />
          </div>
        )}
      </div>

      {/* Products Table */}
      <DataTable
        columns={[
          {
            key: 'select',
            label: (
              <Button
                variant="ghost"
                onClick={(e) => { e.stopPropagation(); handleSelectAll(selectedIds.length !== products.length || products.length === 0); }}
                className="text-text-secondary hover:text-primary min-h-0 h-auto p-1 border-none"
                title="Select All on page"
              >
                {products.length > 0 && selectedIds.length === products.length ? (
                  <FiCheckSquare className="text-xl text-primary" />
                ) : (
                  <FiSquare className="text-xl" />
                )}
              </Button>
            ),
            align: 'center' as const,
            headerClassName: 'w-12',
            render: (product: any) => (
              <Button
                variant="ghost"
                onClick={(e) => { e.stopPropagation(); handleSelectProduct(product._id, !selectedIds.includes(product._id)); }}
                className="text-text-secondary hover:text-primary min-h-0 h-auto p-0 border-none"
              >
                {selectedIds.includes(product._id) ? (
                  <FiCheckSquare className="text-xl text-primary" />
                ) : (
                  <FiSquare className="text-xl" />
                )}
              </Button>
            ),
          },
          {
            key: 'product',
            label: 'Product',
            render: (product: any) => {
              const isLowStock = product.stock <= (product.lowStockThreshold || 10);
              return (
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-lg border border-border-subtle overflow-hidden bg-surface-highlight flex-shrink-0 relative">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="64" height="64"%3E%3Crect width="64" height="64" fill="%23e2e8f0"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%2394a3b8" font-size="10"%3ENo Image%3C/text%3E%3C/svg%3E';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-text-secondary text-xs opacity-50">
                        No Image
                      </div>
                    )}
                    {isLowStock && (
                      <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-bl-lg font-bold">
                        LOW
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-main truncate">{product.name}</p>
                      {product.featured && (
                        <FiStar className="text-yellow-500 flex-shrink-0" title="Featured" />
                      )}
                    </div>
                    <p className="text-xs text-text-secondary truncate mt-1">
                      {product.description.substring(0, 50)}
                      {product.description.length > 50 ? '...' : ''}
                    </p>
                  </div>
                </div>
              );
            },
          },
          {
            key: 'brand',
            label: 'Brand',
            render: (product: any) => <span className="text-main">{product.brand}</span>,
          },
          {
            key: 'category',
            label: 'Category',
            render: (product: any) => (
              <span className="text-subtle">
                {typeof product.mainCategory === 'object' && product.mainCategory !== null && product.mainCategory
                  ? product.mainCategory.name
                  : product.mainCategory || 'N/A'}
              </span>
            ),
          },
          {
            key: 'price',
            label: 'Price',
            render: (product: any) => <span className="text-main">₹{product.price.toFixed(2)}</span>,
          },
          {
            key: 'stock',
            label: 'Stock',
            render: (product: any) => {
              const objHasVariants = product.variants && product.variants.length > 0;
              const isLowStock = product.stock <= (product.lowStockThreshold || 10);
              return (
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-medium ${isLowStock ? 'text-red-600' : product.stock < 50 ? 'text-orange-600' : 'text-green-600'}`}
                  >
                    {product.stock}
                  </span>
                  {isLowStock && <FiAlertCircle className="text-red-500 text-sm" title="Low Stock" />}
                  {objHasVariants && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenVariants(product._id, product.name);
                      }}
                      className="ml-2 h-7 px-2 text-xs"
                    >
                      Variants
                    </Button>
                  )}
                </div>
              );
            },
          },
          {
            key: 'status',
            label: 'Status',
            render: (product: any) => (
              <span className={`badge ${product.isActive ? 'badge-success' : 'badge-error'}`}>
                {product.isActive ? 'Active' : 'Inactive'}
              </span>
            ),
          },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right' as const,
            render: (product: any) => (
              <div className="flex items-center justify-end gap-2">
                <ActionButton
                  action="history"
                  onClick={() => handleOpenHistory(product._id, product.name)}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenAdjustment(product)}
                  className="h-8 w-8 p-0"
                  title="Adjust Stock"
                >
                  <FiPackage className="text-blue-500" />
                </Button>
                <ActionButton
                  action="view"
                  onClick={() => navigate(`/admin/products/${product._id}`)}
                />
                <ActionButton
                  action="edit"
                  onClick={() => navigate(`/admin/products/${product._id}/edit`)}
                />
                <ActionButton
                  action="duplicate"
                  onClick={() => handleDuplicateProduct(product._id, product.name)}
                  disabled={duplicatingId === product._id}
                  loading={duplicatingId === product._id}
                />
                <ActionButton
                  action="delete"
                  onClick={() => handleDeleteProduct(product._id, product.name)}
                  disabled={deletingId === product._id}
                  loading={deletingId === product._id}
                />
              </div>
            ),
          },
        ]}
        data={products}
        rowKey={(product: any) => product._id}
        loading={loading}
        loadingMessage="Loading products..."
        emptyIcon={<FiPackage />}
        emptyTitle="No products found"
        emptyMessage={hasActiveFilters ? 'Try adjusting your filters or search terms' : 'Get started by adding your first product'}
        emptyAction={
          !hasActiveFilters ? (
            <Button
              onClick={() => navigate('/admin/products/new')}
              className="px-4 py-2"
              leftIcon={<FiPlus className="text-lg" />}
            >
              Add Product
            </Button>
          ) : undefined
        }
        rowClassName={(product: any) =>
          selectedIds.includes(product._id) ? 'bg-primary/5' : 'hover:bg-surface-highlight'
        }
        pagination={totalPages > 1 ? {
          page,
          totalPages,
          total,
          limit,
          onPageChange: setPage,
          itemLabel: 'products',
        } : undefined}
      />
      {/* History Modal */}
      {historyModalOpen && historyProduct && (
        <ProductStockHistory
          productId={historyProduct.id}
          productName={historyProduct.name}
          variantSku={historyProduct.sku}
          onClose={() => setHistoryModalOpen(false)}
        />
      )}

      {/* Variants Modal */}
      {variantsModalOpen && variantsProduct && (
        <ProductVariantsModal
          productId={variantsProduct.id}
          productName={variantsProduct.name}
          onClose={() => setVariantsModalOpen(false)}
          onViewHistory={(variantSku, variantName) => {
            // Give history modal all needed details and open it
            setHistoryProduct({ id: variantsProduct.id, name: variantName, sku: variantSku });
            setHistoryModalOpen(true);
          }}
        />
      )}

      {/* Stock Adjustment Dialog */}
      {adjustmentDialogOpen && adjustmentProduct && (
        <StockAdjustmentDialog
          open={adjustmentDialogOpen}
          onClose={() => setAdjustmentDialogOpen(false)}
          productId={adjustmentProduct.id}
          productName={adjustmentProduct.name}
          currentStock={adjustmentProduct.stock}
          onSuccess={handleAdjustmentSuccess}
        />
      )}
    </div>
  );
}
