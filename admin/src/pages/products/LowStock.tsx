import { useNavigate } from 'react-router-dom';
import {
  FiEye,
  FiEdit,
  FiAlertCircle,
  FiClock,
  FiArrowLeft,
  FiCheckSquare,
  FiSquare,
  FiPackage,
  FiTrash2,
  FiStar
} from 'react-icons/fi';
import { useState } from 'react';

import AdminPageHeader from '../../components/common/AdminPageHeader';
import ProductStockHistory from '../../components/products/ProductStockHistory';
import { useProducts } from '../../hooks/useProducts';

export default function LowStock() {
  const navigate = useNavigate();

  // Initialize useProducts with lowStock: true
  const {
    products,
    loading,
    error,
    // Pagination (less critical here but good to have)
    // Bulk Actions
    selectedIds,
    handleSelectProduct,
    handleSelectAll,
    handleBulkAction,
    isBulkLoading,
    handleDeleteProduct,
    deletingId
  } = useProducts({ initialLowStock: true });

  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [historyProduct, setHistoryProduct] = useState<{ id: string; name: string } | null>(null);

  const handleOpenHistory = (id: string, name: string) => {
    setHistoryProduct({ id, name });
    setHistoryModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Low Stock Products"
        description="Monitor and restock products running low"
        action={
          <button
            onClick={() => navigate('/admin/products')}
            className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-text-primary hover:bg-surface-highlight rounded-lg transition-colors font-medium"
          >
            <FiArrowLeft className="text-lg" />
            <span className="hidden sm:inline">Back to Products</span>
          </button>
        }
      />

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
          </div>
        </div>
      )}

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

      {/* Products Table */}
      <div className="card-base overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-text-secondary">Loading low stock products...</p>
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <FiPackage className="mx-auto text-4xl text-text-secondary mb-4 opacity-50" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">No low stock products</h3>
            <p className="text-text-secondary mb-4">
              Great job! All your products are well stocked.
            </p>
            <button
              onClick={() => navigate('/admin/products')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors"
            >
              View All Products
            </button>
          </div>
        ) : (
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
                  <th className="table-header">Product</th>
                  <th className="table-header">Brand</th>
                  <th className="table-header">Price</th>
                  <th className="table-header">Stock</th>
                  <th className="table-header">Status</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-surface divide-y divide-border-subtle">
                {products.map((product) => {
                  const isCritical = product.stock <= 5;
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
                            <div className={`absolute top-0 right-0 ${isCritical ? 'bg-red-600' : 'bg-orange-500'} text-white text-[10px] px-1.5 py-0.5 rounded-bl-lg font-bold`}>
                              {isCritical ? 'CRITICAL' : 'LOW'}
                            </div>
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
                        <span className="text-main">₹{product.price.toFixed(2)}</span>
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-bold ${isCritical ? 'text-red-600' : 'text-orange-500'}`}>
                            {product.stock}
                          </span>
                          {isCritical && <FiAlertCircle className="text-red-600 text-sm animate-pulse" title="Critical Stock" />}
                        </div>
                      </td>
                      <td className="table-cell">
                        <span className={`badge ${product.isActive ? 'badge-success' : 'badge-error'}`}>
                          {product.isActive ? 'Active' : 'Inactive'}
                        </span>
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
