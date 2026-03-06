import { useState, useEffect } from 'react';
import { FiFilter, FiShoppingCart } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { DataTable, Button, ActionButton, type DataTableColumn } from '@dylan/ui';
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

    const columns: DataTableColumn<IOrder>[] = [
        {
            key: 'orderNumber',
            label: 'Order ID',
            render: (order) => (
                <span className="font-medium text-text-primary font-mono">
                    {order.orderNumber}
                </span>
            ),
        },
        {
            key: 'customer',
            label: 'Customer',
            render: (order) => (
                <div>
                    <div className="text-text-primary font-medium">
                        {order.userId?.name || 'Unknown User'}
                    </div>
                    <div className="text-xs text-text-secondary">
                        {order.userId?.email}
                    </div>
                </div>
            ),
        },
        {
            key: 'date',
            label: 'Date',
            render: (order) => (
                <span className="text-text-secondary">
                    {new Date(order.createdAt).toLocaleDateString()}
                </span>
            ),
        },
        {
            key: 'total',
            label: 'Total',
            render: (order) => (
                <span className="font-medium text-text-primary">
                    ₹{order.total.toFixed(2)}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            render: (order) => (
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${ORDER_STATUS_STYLES[order.status]}`}>
                    {order.status}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (order) => (
                <ActionButton
                    action="view"
                    onClick={() => navigate(order._id)}
                    title="View Details"
                />
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Orders Management"
                description="Manage and track customer orders"
                action={
                    <Button
                        variant="secondary"
                        onClick={handleFilterReset}
                        className="text-text-secondary border-border-subtle"
                        leftIcon={<FiFilter className="text-lg" />}
                    >
                        Reset Filters
                    </Button>
                }
            />

            {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                    <div className="flex items-center gap-3">
                        <div className="text-red-600 font-bold">Error</div>
                        <p className="text-red-700 text-sm">{error}</p>
                        <Button variant="ghost" onClick={() => setError(null)} className="ml-auto text-red-600 hover:text-red-800 p-1">
                            ×
                        </Button>
                    </div>
                </div>
            )}

            <div className="bg-surface rounded-xl border border-border-subtle shadow-sm p-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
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

                    <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-lg border border-primary/10">
                        <FiShoppingCart className="text-primary" />
                        <span className="font-medium text-primary">Total Orders: {total}</span>
                    </div>
                </div>
            </div>

            <DataTable<IOrder>
                columns={columns}
                data={orders}
                rowKey={(order) => order._id}
                loading={loading}
                loadingMessage="Loading orders..."
                emptyIcon={<FiShoppingCart />}
                emptyTitle="No orders found"
                emptyMessage="Try adjusting your filters"
                pagination={totalPages > 1 ? {
                    page,
                    totalPages,
                    total,
                    limit: 10,
                    onPageChange: setPage,
                    itemLabel: 'orders',
                } : undefined}
            />
        </div>
    );
}
