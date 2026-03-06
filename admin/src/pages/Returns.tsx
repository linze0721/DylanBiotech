import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCornerUpLeft } from 'react-icons/fi';
import { DataTable, ActionButton, type DataTableColumn } from '@dylan/ui';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    FormControl,
    Select,
    MenuItem,
    TextField,
    Typography,
} from '@mui/material';
import { getAllOrders, type IOrder } from '../services/orderApi';
import { updateOrderReturnStatus } from '../services/adminApi';
import AdminPageHeader from '../components/common/AdminPageHeader';

const STATUS_COLORS: Record<string, string> = {
    Approved: 'badge-success',
    Rejected: 'badge-error',
    Completed: 'bg-blue-100 text-blue-800 border border-blue-200',
    Requested: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
};

export default function Returns() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState<IOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page] = useState(1);

    // Dialog State
    const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [returnStatus, setReturnStatus] = useState('');
    const [adminNote, setAdminNote] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        loadOrders();
    }, [page]);

    const loadOrders = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getAllOrders({ page, limit: 50 });
            const ordersWithReturns = response.orders.filter((order: any) => order.returnInfo);
            setOrders(ordersWithReturns);
        } catch (err: any) {
            setError(err.message || 'Failed to load return requests');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDialog = (order: IOrder) => {
        setSelectedOrder(order);
        setReturnStatus((order as any).returnInfo?.status || 'Requested');
        setAdminNote((order as any).returnInfo?.adminNote || '');
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setSelectedOrder(null);
    };

    const handleUpdateStatus = async () => {
        if (!selectedOrder) return;
        try {
            setProcessing(true);
            await updateOrderReturnStatus(selectedOrder._id, returnStatus, adminNote);

            setOrders(orders.map(o =>
                o._id === selectedOrder._id
                    ? { ...o, returnInfo: { ...(o as any).returnInfo, status: returnStatus, adminNote } } as any
                    : o
            ));

            handleCloseDialog();
        } catch (err: any) {
            setError(err.message || 'Failed to update return status');
        } finally {
            setProcessing(false);
        }
    };

    const columns: DataTableColumn<IOrder>[] = [
        {
            key: 'orderNumber',
            label: 'Order ID',
            render: (order) => (
                <span className="font-medium text-text-primary font-mono">{(order as any).orderNumber}</span>
            ),
        },
        {
            key: 'customer',
            label: 'Customer',
            render: (order) => (
                <div>
                    <div className="font-medium text-text-primary">{(order as any).userId?.name || 'Guest'}</div>
                    <div className="text-xs text-text-secondary">{(order as any).userId?.email}</div>
                </div>
            ),
        },
        {
            key: 'dateRequested',
            label: 'Date Requested',
            render: (order) => (
                <span className="text-text-secondary">
                    {(order as any).returnInfo?.processedAt
                        ? new Date((order as any).returnInfo.processedAt).toLocaleDateString()
                        : 'N/A'}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            render: (order) => {
                const status = (order as any).returnInfo?.status || 'Unknown';
                return (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-800'}`}>
                        {status}
                    </span>
                );
            },
        },
        {
            key: 'notes',
            label: 'Notes',
            render: (order) => (
                <span className="text-text-secondary text-sm truncate max-w-[200px] block">
                    {(order as any).returnInfo?.adminNote || '-'}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (order) => (
                <div className="flex items-center justify-end gap-2">
                    <ActionButton
                        action="view"
                        onClick={() => navigate(`/admin/orders/${order._id}`)}
                        title="View Order"
                    />
                    <ActionButton
                        action="edit"
                        onClick={() => handleOpenDialog(order)}
                        title="Update Status"
                    />
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Return Requests"
                description="Manage customer return requests and refunds"
            />

            {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                    <span className="text-red-700">{error}</span>
                </div>
            )}

            <DataTable<IOrder>
                columns={columns}
                data={orders}
                rowKey={(order) => order._id}
                loading={loading}
                loadingMessage="Loading return requests..."
                emptyIcon={<FiCornerUpLeft />}
                emptyTitle="No return requests found"
                emptyMessage="No customers have requested returns yet."
            />

            {/* Update Dialog — keeping MUI Dialog for now (complex form) */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog}>
                <DialogTitle>Update Return Status</DialogTitle>
                <DialogContent sx={{ minWidth: 400, pt: 2 }}>
                    <FormControl fullWidth sx={{ mt: 1, mb: 2 }}>
                        <Typography variant="caption" color="text.secondary" gutterBottom>
                            Status
                        </Typography>
                        <Select
                            value={returnStatus}
                            onChange={(e) => setReturnStatus(e.target.value)}
                            size="small"
                        >
                            <MenuItem value="Requested">Requested</MenuItem>
                            <MenuItem value="Approved">Approved</MenuItem>
                            <MenuItem value="Rejected">Rejected</MenuItem>
                            <MenuItem value="Completed">Completed</MenuItem>
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        label="Admin Note"
                        multiline
                        rows={3}
                        value={adminNote}
                        onChange={(e) => setAdminNote(e.target.value)}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button
                        onClick={handleUpdateStatus}
                        variant="contained"
                        disabled={processing}
                    >
                        {processing ? 'Updating...' : 'Update'}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
}
