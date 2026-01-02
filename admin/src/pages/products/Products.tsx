import { useNavigate } from 'react-router-dom';
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiFilter,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiAlertCircle,
  FiStar,
  FiPackage,
  FiClock,
  FiCheckSquare,
  FiSquare,
  FiCopy,
} from 'react-icons/fi';
import { useState } from 'react';

import AdminPageHeader from '../../components/common/AdminPageHeader';
import AdminSearchInput from '../../components/common/AdminSearchInput';
import AdminFilterSelect from '../../components/common/AdminFilterSelect';
import ProductStockHistory from '../../components/products/ProductStockHistory';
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
  const [historyProduct, setHistoryProduct] = useState<{ id: string; name: string } | null>(null);

  const handleOpenHistory = (id: string, name: string) => {
    setHistoryProduct({ id, name });
    setHistoryModalOpen(true);
  };

  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  const handleDuplicateProduct = async (id: string, name: string) => {
    if (!window.confirm(`Duplicate "${name}"? A copy will be created as inactive with 0 stock.`)) return;
    try {
      setDuplicatingId(id);
      const newProduct = await duplicateProduct(id);
      alert(`Duplicate created: "${newProduct.name}". Redirecting to edit...`);
      navigate(`/admin/products/${newProduct._id}/edit`);
    } catch (err) {
      console.error('Duplicate failed:', err);
      alert('Failed to duplicate product. Please try again.');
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
          <button
            onClick={() => navigate('/admin/products/new')}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors font-medium"
          >
            <FiPlus className="text-lg" />
            Add Product
          </button>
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
            <button
              onClick={() => handleSelectAll(false)}
              className="text-sm underline opacity-80 hover:opacity-100"
            >
              Clear selection
            </button>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleBulkAction('activate')}
              disabled={isBulkLoading}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
            >
              Activate
            </button>
            <button
              onClick={() => handleBulkAction('deactivate')}
              disabled={isBulkLoading}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-medium transition-colors"
            >
              Deactivate
            </button>
            <button
              onClick={() => handleBulkAction('delete')}
              disabled={isBulkLoading}
              className="px-3 py-1.5 bg-red-500 hover:bg-red-600 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              {isBulkLoading ? 'Processing...' : (
                <>
                  <FiTrash2 /> Delete
                </>
              )}
            </button>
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
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${showFilters || hasActiveFilters
              ? 'bg-secondary border-primary/30 text-primary'
              : 'bg-surface border-border-subtle text-text-secondary hover:bg-surface-highlight'
              }`}
          >
            <FiFilter className="text-lg" />
            <span>Filters</span>
            {hasActiveFilters && (
              <span className="bg-primary text-white text-xs px-2 py-0.5 rounded-full">
                {[selectedCategory, selectedBrand, featuredFilter !== null, searchTerm].filter(Boolean).length}
              </span>
            )}
          </button>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-text-primary hover:bg-surface-highlight rounded-lg border border-border-subtle transition-colors"
            >
              <FiX className="text-lg" />
              Clear
            </button>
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
      <div className="card-base overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-text-secondary">Loading products...</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <FiPackage className="mx-auto text-4xl text-text-secondary mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">No products found</h3>
            <p className="text-text-secondary mb-4">
              {hasActiveFilters
                ? 'Try adjusting your filters or search terms'
                : 'Get started by adding your first product'}
            </p>
            {!hasActiveFilters && (
              <button
                onClick={() => navigate('/admin/products/new')}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors"
              >
                <FiPlus className="text-lg" />
                Add Product
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-surface-highlight border-b border-border-subtle">
                  <tr>
                    <th className="table-header w-12 text-center">
                      <button
                        onClick={() => handleSelectAll(selectedIds.length !== products.length)}
                        className="text-text-secondary hover:text-primary transition-colors"
                      >
                        {selectedIds.length === products.length && products.length > 0 ? (
                          <FiCheckSquare className="text-xl text-primary" />
                        ) : (
                          <FiSquare className="text-xl" />
                        )}
                      </button>
                    </th>
                    <th className="table-header">
                      Product
                    </th>
                    <th className="table-header">
                      Brand
                    </th>
                    <th className="table-header">
                      Category
                    </th>
                    <th className="table-header">
                      Price
                    </th>
                    <th className="table-header">
                      Stock
                    </th>
                    <th className="table-header">
                      Status
                    </th>
                    <th className="table-header text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-surface divide-y divide-border-subtle">
                  {products.map((product) => {
                    const isLowStock = product.stock <= (product.lowStockThreshold || 10);
                    return (
                      <tr key={product._id} className={`transition-colors ${selectedIds.includes(product._id) ? 'bg-primary/5' : 'hover:bg-surface-highlight'}`}>
                        <td className="table-cell text-center">
                          <button
                            onClick={() => handleSelectProduct(product._id, !selectedIds.includes(product._id))}
                            className="text-text-secondary hover:text-primary transition-colors"
                          >
                            {selectedIds.includes(product._id) ? (
                              <FiCheckSquare className="text-xl text-primary" />
                            ) : (
                              <FiSquare className="text-xl" />
                            )}
                          </button>
                        </td>
                        <td className="table-cell">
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
                        </td>
                        <td className="table-cell">
                          <span className="text-main">{product.brand}</span>
                        </td>
                        <td className="table-cell">
                          <span className="text-subtle">
                            {typeof product.mainCategory === 'object' && product.mainCategory
                              ? product.mainCategory.name
                              : product.mainCategory || 'N/A'}
                          </span>
                        </td>
                        <td className="table-cell">
                          <span className="text-main">₹{product.price.toFixed(2)}</span>
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-sm font-medium ${isLowStock ? 'text-red-600' : product.stock < 50 ? 'text-orange-600' : 'text-green-600'
                                }`}
                            >
                              {product.stock}
                            </span>
                            {isLowStock && <FiAlertCircle className="text-red-500 text-sm" title="Low Stock" />}
                          </div>
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center gap-2">
                            <span
                              className={`badge ${product.isActive ? 'badge-success' : 'badge-error'}`}
                            >
                              {product.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                        </td>
                        <td className="table-cell text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenHistory(product._id, product.name)}
                              className="p-2 text-text-secondary hover:text-primary hover:bg-surface-highlight rounded-lg transition-colors"
                              title="Stock History"
                            >
                              <FiClock className="text-lg" />
                            </button>
                            <button
                              onClick={() => navigate(`/admin/products/${product._id}`)}
                              className="p-2 text-primary hover:text-accent hover:bg-secondary rounded-lg transition-colors"
                              title="View"
                            >
                              <FiEye className="text-lg" />
                            </button>
                            <button
                              onClick={() => navigate(`/admin/products/${product._id}/edit`)}
                              className="btn-icon-ghost"
                              title="Edit"
                            >
                              <FiEdit className="text-lg" />
                            </button>
                            <button
                              onClick={() => handleDuplicateProduct(product._id, product.name)}
                              disabled={duplicatingId === product._id}
                              className="p-2 text-purple-600 hover:text-purple-500 hover:bg-purple-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Duplicate"
                            >
                              {duplicatingId === product._id ? (
                                <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <FiCopy className="text-lg" />
                              )}
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(product._id, product.name)}
                              disabled={deletingId === product._id}
                              className="p-2 text-red-500 hover:text-red-400 hover:bg-red-50/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Delete"
                            >
                              {deletingId === product._id ? (
                                <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <FiTrash2 className="text-lg" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-border-subtle flex items-center justify-between">
                <div className="text-sm text-text-secondary">
                  Showing <span className="font-medium text-text-primary">{(page - 1) * limit + 1}</span> to{' '}
                  <span className="font-medium text-text-primary">{Math.min(page * limit, total)}</span> of{' '}
                  <span className="font-medium text-text-primary">{total}</span> products
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 border border-border-subtle rounded-lg hover:bg-surface-highlight disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronLeft className="text-lg" />
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setPage(pageNum)}
                          className={`px-3 py-1 text-sm rounded-lg transition-colors ${page === pageNum
                            ? 'bg-primary text-white'
                            : 'text-text-secondary hover:bg-surface-highlight'
                            }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 border border-border-subtle rounded-lg hover:bg-surface-highlight disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronRight className="text-lg" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      {/* History Modal */}
      {historyModalOpen && historyProduct && (
        <ProductStockHistory
          productId={historyProduct.id}
          productName={historyProduct.name}
          onClose={() => setHistoryModalOpen(false)}
        />
      )}
    </div>
  );
}
