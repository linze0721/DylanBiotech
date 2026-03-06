import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FiAlertTriangle,
    FiPackage,
    FiPlus,
    FiUpload,
    FiGrid,
    FiTag,
    FiShoppingCart,
    FiPercent,
    FiExternalLink,
    FiRefreshCw,
} from 'react-icons/fi';
import { Button } from '@dylan/ui';
import { getLowStockProducts, type Product } from '../../services/productApi';

// ===== LOW STOCK WIDGET =====

interface LowStockWidgetProps {
    maxItems?: number;
}

export const LowStockWidget: React.FC<LowStockWidgetProps> = ({ maxItems = 5 }) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchLowStock = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await getLowStockProducts(maxItems);
            setProducts(data);
        } catch (err) {
            setError('Failed to load low stock products');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLowStock();
    }, [maxItems]);

    if (loading) {
        return (
            <div className="bg-surface rounded-xl border border-border-subtle p-6">
                <div className="animate-pulse space-y-3">
                    <div className="h-6 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-10 bg-slate-200 rounded"></div>
                    <div className="h-10 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-surface rounded-xl border border-border-subtle p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                    <FiAlertTriangle className="text-amber-500" />
                    Low Stock Alert
                </h3>
                <Button
                    variant="ghost"
                    onClick={fetchLowStock}
                    className="p-1.5 hover:bg-slate-100 text-slate-500 min-h-0 h-auto"
                    title="Refresh"
                >
                    <FiRefreshCw size={16} />
                </Button>
            </div>

            {error && (
                <p className="text-red-500 text-sm">{error}</p>
            )}

            {products.length === 0 && !error && (
                <div className="text-center py-6 text-slate-500">
                    <FiPackage className="mx-auto text-3xl mb-2 text-green-500" />
                    <p>All products have sufficient stock!</p>
                </div>
            )}

            {products.length > 0 && (
                <div className="space-y-2">
                    {products.map((product) => (
                        <Link
                            key={product._id}
                            to={`/admin/products/edit/${product._id}`}
                            className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors group"
                        >
                            <div className="flex items-center gap-3">
                                {product.image ? (
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-10 h-10 rounded object-cover"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center">
                                        <FiPackage className="text-slate-400" />
                                    </div>
                                )}
                                <div>
                                    <p className="font-medium text-text-primary text-sm line-clamp-1">
                                        {product.name}
                                    </p>
                                    <p className="text-xs text-slate-500">{product.brand}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${product.stock === 0
                                    ? 'bg-red-100 text-red-700'
                                    : product.stock <= 5
                                        ? 'bg-amber-100 text-amber-700'
                                        : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                    {product.stock} left
                                </span>
                                <FiExternalLink className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {products.length > 0 && (
                <Link
                    to="/admin/products?lowStock=true"
                    className="block text-center text-sm text-primary hover:underline mt-4"
                >
                    View All Low Stock Products →
                </Link>
            )}
        </div>
    );
};

// ===== QUICK ACTIONS WIDGET =====

interface QuickAction {
    icon: React.ReactNode;
    label: string;
    to: string;
    color: string;
}

export const QuickActionsWidget: React.FC = () => {
    const actions: QuickAction[] = [
        { icon: <FiPlus />, label: 'Add Product', to: '/admin/products/new', color: 'bg-primary' },
        { icon: <FiUpload />, label: 'Bulk Import', to: '/admin/products/import', color: 'bg-purple-500' },
        { icon: <FiGrid />, label: 'Categories', to: '/admin/categories', color: 'bg-blue-500' },
        { icon: <FiTag />, label: 'Tag Categories', to: '/admin/tag-categories', color: 'bg-green-500' },
        { icon: <FiShoppingCart />, label: 'Orders', to: '/admin/orders', color: 'bg-orange-500' },
        { icon: <FiPercent />, label: 'Coupons', to: '/admin/coupons', color: 'bg-pink-500' },
    ];

    return (
        <div className="bg-surface rounded-xl border border-border-subtle p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {actions.map((action) => (
                    <Link
                        key={action.label}
                        to={action.to}
                        className="flex flex-col items-center gap-2 p-4 rounded-lg border border-slate-100 hover:border-primary hover:shadow-sm transition-all group"
                    >
                        <div className={`p-3 rounded-lg ${action.color} text-white group-hover:scale-110 transition-transform`}>
                            {action.icon}
                        </div>
                        <span className="text-sm font-medium text-text-primary text-center">
                            {action.label}
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    );
};

// ===== RECENT ORDERS PREVIEW =====

export const RecentOrdersWidget: React.FC = () => {
    // Placeholder - would need order API integration
    return (
        <div className="bg-surface rounded-xl border border-border-subtle p-6">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-text-primary flex items-center gap-2">
                    <FiShoppingCart className="text-primary" />
                    Recent Orders
                </h3>
                <Link to="/admin/orders" className="text-sm text-primary hover:underline">
                    View All
                </Link>
            </div>
            <div className="text-center py-8 text-slate-500">
                <FiShoppingCart className="mx-auto text-3xl mb-2" />
                <p>Order preview coming soon</p>
            </div>
        </div>
    );
};

// ===== INVENTORY VALUE WIDGET =====

export interface InventoryStats {
    totalProducts: number;
    totalStock: number;
    stockValueAtCost: number;
    stockValueAtSelling: number;
}

interface InventoryValueWidgetProps {
    stats?: InventoryStats;
}

export const InventoryValueWidget: React.FC<InventoryValueWidgetProps> = ({ stats }) => {


    if (!stats) {
        return (
            <div className="bg-surface rounded-xl border border-border-subtle p-6">
                <div className="animate-pulse space-y-3">
                    <div className="h-6 bg-slate-200 rounded w-1/3"></div>
                    <div className="h-16 bg-slate-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-surface rounded-xl border border-border-subtle p-6">
            <h3 className="text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
                <FiPackage className="text-primary" />
                Inventory Value
            </h3>

            <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-slate-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-text-primary">{stats?.totalProducts || 0}</p>
                    <p className="text-xs text-text-secondary">Products</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-text-primary">{stats?.totalStock?.toLocaleString() || 0}</p>
                    <p className="text-xs text-text-secondary">Total Units</p>
                </div>
            </div>

            <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm text-text-secondary">Value at Cost</span>
                    <span className="font-semibold text-text-primary">
                        ₹{stats?.stockValueAtCost?.toLocaleString() || 0}
                    </span>
                </div>
                <div className="flex justify-between items-center py-2">
                    <span className="text-sm text-text-secondary">Value at Selling</span>
                    <span className="font-semibold text-green-600">
                        ₹{stats?.stockValueAtSelling?.toLocaleString() || 0}
                    </span>
                </div>
                <div className="flex justify-between items-center py-2 bg-green-50 rounded-lg px-3">
                    <span className="text-sm font-medium text-green-700">Potential Profit</span>
                    <span className="font-bold text-green-700">
                        ₹{((stats?.stockValueAtSelling || 0) - (stats?.stockValueAtCost || 0)).toLocaleString()}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default LowStockWidget;
