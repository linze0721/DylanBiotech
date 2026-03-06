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
import { DataTable, Button, type DataTableColumn } from '@dylan/ui';

import AdminPageHeader from '../../components/common/AdminPageHeader';
import ProductStockHistory from '../../components/products/ProductStockHistory';
import { useProducts } from '../../hooks/useProducts';

interface ProductRow {
  _id: string;
  name: string;
  description: string;
  brand: string;
  price: number;
  stock: number;
  lowStockThreshold?: number;
  isActive: boolean;
  featured: boolean;
  image?: string;
}

export default function LowStock() {
  const navigate = useNavigate();

  const {
    products,
    loading,
    error,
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

  const columns: DataTableColumn<ProductRow>[] = [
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
      align: 'center',
      headerClassName: 'w-12',
      render: (product) => (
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
      render: (product) => {
        const isCritical = product.stock <= 5;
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
        );
      },
    },
    {
      key: 'brand',
      label: 'Brand',
      render: (product) => <span className="text-main">{product.brand}</span>,
    },
    {
      key: 'price',
      label: 'Price',
      render: (product) => <span className="text-main">₹{product.price.toFixed(2)}</span>,
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (product) => {
        const isCritical = product.stock <= 5;
        return (
          <div className="flex items-center gap-2">
            <span className={`text-sm font-bold ${isCritical ? 'text-red-600' : 'text-orange-500'}`}>
              {product.stock}
            </span>
            {isCritical && <FiAlertCircle className="text-red-600 text-sm animate-pulse" title="Critical Stock" />}
          </div>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      render: (product) => (
        <span className={`badge ${product.isActive ? 'badge-success' : 'badge-error'}`}>
          {product.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (product) => (
        <div className="flex items-center justify-end gap-2">
          <Button
            variant="ghost"
            onClick={() => handleOpenHistory(product._id, product.name)}
            title="Stock History"
            className="p-2"
          >
            <FiClock className="text-lg" />
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate(`/admin/products/${product._id}`)}
            title="View"
            className="p-2 text-primary hover:bg-secondary"
          >
            <FiEye className="text-lg" />
          </Button>
          <Button
            variant="ghost"
            onClick={() => navigate(`/admin/products/${product._id}/edit`)}
            title="Edit"
            className="p-2"
          >
            <FiEdit className="text-lg" />
          </Button>
          <Button
            variant="ghost"
            onClick={() => handleDeleteProduct(product._id, product.name)}
            disabled={deletingId === product._id}
            title="Delete"
            className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50"
          >
            {deletingId === product._id ? (
              <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <FiTrash2 className="text-lg" />
            )}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Low Stock Products"
        description="Monitor and restock products running low"
        action={
          <Button
            variant="ghost"
            onClick={() => navigate('/admin/products')}
            className="text-text-secondary hover:text-text-primary hover:bg-surface-highlight border-none"
            leftIcon={<FiArrowLeft className="text-lg" />}
          >
            <span className="hidden sm:inline">Back to Products</span>
          </Button>
        }
      />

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

      <DataTable<ProductRow>
        columns={columns}
        data={products as unknown as ProductRow[]}
        rowKey={(product) => product._id}
        loading={loading}
        loadingMessage="Loading low stock products..."
        emptyIcon={<FiPackage />}
        emptyTitle="No low stock products"
        emptyMessage="Great job! All your products are well stocked."
        emptyAction={
          <Button
            onClick={() => navigate('/admin/products')}
            className="px-4 py-2"
          >
            View All Products
          </Button>
        }
        rowClassName={(product) =>
          selectedIds.includes(product._id) ? 'bg-primary/5' : 'hover:bg-surface-highlight'
        }
      />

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
