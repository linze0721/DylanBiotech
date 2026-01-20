import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Button,
    IconButton,
    CircularProgress,
    Alert,
    FormControl,
    Select,
    MenuItem,
    TextField,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions
} from '@mui/material';
import { Visibility, Edit } from '@mui/icons-material';
import { getAllOrders, type IOrder } from '../services/orderApi';
import { updateOrderReturnStatus } from '../services/adminApi';

export default function Returns() {
    const navigate = useNavigate();
    const [orders, setOrders] = useState<IOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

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
            // Fetch all orders for now and filter client side as API doesnt support return filter yet
            // In a real app with many orders, we should add backend filtering
            const response = await getAllOrders({ page, limit: 50 });
            const ordersWithReturns = response.orders.filter((order: any) => order.returnInfo);
            setOrders(ordersWithReturns);
            setTotalPages(response.pagination.pages);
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

            // Update local state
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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved': return 'success';
            case 'Rejected': return 'error';
            case 'Completed': return 'info';
            case 'Requested': return 'warning';
            default: return 'default';
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}><CircularProgress /></Box>;

    return (
        <Box>
            <Typography variant="h4" component="h1" fontWeight="bold" sx={{ mb: 3 }}>
                Return Requests
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            <Card>
                <CardContent>
                    <TableContainer component={Paper} elevation={0}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Order ID</TableCell>
                                    <TableCell>Customer</TableCell>
                                    <TableCell>Date Requested</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Notes</TableCell>
                                    <TableCell align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {orders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center">No return requests found</TableCell>
                                    </TableRow>
                                ) : (
                                    orders.map((order: any) => (
                                        <TableRow key={order._id}>
                                            <TableCell>{order.orderNumber}</TableCell>
                                            <TableCell>
                                                <Typography variant="body2" fontWeight="bold">{order.userId?.name || 'Guest'}</Typography>
                                                <Typography variant="caption" color="text.secondary">{order.userId?.email}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                {order.returnInfo?.processedAt
                                                    ? new Date(order.returnInfo.processedAt).toLocaleDateString()
                                                    : 'N/A'}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={order.returnInfo?.status}
                                                    color={getStatusColor(order.returnInfo?.status)}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell sx={{ maxWidth: 200 }} className="truncate">
                                                {order.returnInfo?.adminNote || '-'}
                                            </TableCell>
                                            <TableCell align="right">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() => navigate(`/admin/orders/${order._id}`)}
                                                    title="View Order"
                                                >
                                                    <Visibility />
                                                </IconButton>
                                                <IconButton
                                                    color="secondary"
                                                    onClick={() => handleOpenDialog(order)}
                                                    title="Update Status"
                                                >
                                                    <Edit />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            {/* Update Dialog */}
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
        </Box>
    );
}
