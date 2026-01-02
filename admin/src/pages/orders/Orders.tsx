import { useState, useEffect } from 'react';

import { FiEye, FiFilter, FiShoppingCart } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { getAllOrders, OrderStatus, type IOrder } from '../../services/orderApi';

import AdminPageHeader from '../../components/common/AdminPageHeader';
import AdminFilterSelect from '../../components/common/AdminFilterSelect';

const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
    [OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    [OrderStatus.CONFIRMED]: 'bg-blue-100 text-blue-800 border-blue-200',
    [OrderStatus.PROCESSING]: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    [OrderStatus.SHIPPED]: 'bg-purple-100 text-purple-800 border-purple-200',
    [OrderStatus.DELIVERED]: 'bg-green-100 text-green-800 border-green-200',
    [OrderStatus.CANCELLED]: 'bg-red-100 text-red-800 border-red-200',
};

export default function Orders() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState<IOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    // Filters
    const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');

    useEffect(() => {
        loadOrders();
    }, [page, statusFilter]);

    const loadOrders = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getAllOrders({
                page,
                limit: 10,
                status: statusFilter || undefined,
            });
            setOrders(response.orders);
            setTotalPages(response.pagination.pages);
            setTotal(response.pagination.total);
        } catch (err: any) {
            setError(err.message || 'Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterReset = () => {
        setStatusFilter('');
        setPage(1);
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Orders Management"
                description="Manage and track customer orders"
                action={
                    <button
                        onClick={handleFilterReset}
                        className="flex items-center gap-2 px-4 py-2 border border-border-subtle rounded-lg hover:bg-surface-highlight transition-colors text-text-secondary"
                    >
                        <FiFilter className="text-lg" />
                        Reset Filters
                    </button>
                }
            />

            {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="text-red-600 font-bold">Error</div>
                        <p className="text-red-700 text-sm">{error}</p>
                        <button onClick={() => setError(null)} className="ml-auto text-red-600 hover:text-red-800">
                            ×
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-surface rounded-xl border border-border-subtle shadow-sm p-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Filters */}
                    <div className="w-full md:w-64">
                        <AdminFilterSelect
                            value={statusFilter}
                            label="Status"
                            onChange={(value) => setStatusFilter(value as OrderStatus | '')}
                            options={[
                                { value: '', label: 'All Statuses' },
                                ...Object.values(OrderStatus).map((status) => ({ value: status, label: status })),
                            ]}
                            fullWidth
                        />
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-lg border border-primary/10">
                        <FiShoppingCart className="text-primary" />
                        <span className="font-medium text-primary">Total Orders: {total}</span>
                    </div>
                </div>
            </div>

            <div className="card-base overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-text-secondary">Loading orders...</p>
                        </div>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="text-center py-12">
                        <FiShoppingCart className="mx-auto text-4xl text-text-secondary mb-4 opacity-50" />
                        <h3 className="text-lg font-semibold text-text-primary mb-2">No orders found</h3>
                        <p className="text-text-secondary">Try adjusting your filters</p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-surface-highlight border-b border-border-subtle">
                                    <tr>
                                        <th className="table-header">Order ID</th>
                                        <th className="table-header">Customer</th>
                                        <th className="table-header">Date</th>
                                        <th className="table-header">Total</th>
                                        <th className="table-header">Status</th>
                                        <th className="table-header text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-surface divide-y divide-border-subtle">
                                    {orders.map((order) => (
                                        <tr key={order._id} className="hover:bg-surface-highlight transition-colors">
                                            <td className="table-cell">
                                                <span className="font-medium text-text-primary font-mono">
                                                    {order.orderNumber}
                                                </span>
                                            </td>
                                            <td className="table-cell">
                                                <div>
                                                    <div className="text-text-primary font-medium">
                                                        {order.userId?.name || 'Unknown User'}
                                                    </div>
                                                    <div className="text-xs text-text-secondary">
                                                        {order.userId?.email}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="table-cell">
                                                <span className="text-text-secondary">
                                                    {new Date(order.createdAt).toLocaleDateString()}
                                                </span>
                                            </td>
                                            <td className="table-cell">
                                                <span className="font-medium text-text-primary">
                                                    ₹{order.total.toFixed(2)}
                                                </span>
                                            </td>
                                            <td className="table-cell">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${ORDER_STATUS_STYLES[order.status]}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="table-cell text-right">
                                                <button
                                                    onClick={() => navigate(order._id)}
                                                    className="p-2 text-primary hover:text-accent hover:bg-secondary rounded-lg transition-colors"
                                                    title="View Details"
                                                >
                                                    <FiEye className="text-lg" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 1 && (
                            <div className="px-6 py-4 border-t border-border-subtle flex items-center justify-center">
                                <div className="flex items-center gap-2">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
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
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
