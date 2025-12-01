import { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    IconButton,
    Alert,
    CircularProgress,
    Tooltip,
    Grid,
    Pagination,
} from '@mui/material';
import {
    Visibility,
    FilterList,
    ShoppingCart,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { getAllOrders, OrderStatus, type IOrder } from '../services/orderApi';
import ScrollableBox from '../components/ScrollableBox';
import AdminPageHeader from '../components/common/AdminPageHeader';
import AdminFilterSelect from '../components/common/AdminFilterSelect';

const ORDER_STATUS_COLORS: Record<OrderStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
    [OrderStatus.PENDING]: 'warning',
    [OrderStatus.CONFIRMED]: 'info',
    [OrderStatus.PROCESSING]: 'primary',
    [OrderStatus.SHIPPED]: 'secondary',
    [OrderStatus.DELIVERED]: 'success',
    [OrderStatus.CANCELLED]: 'error',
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
        <Box>
            <AdminPageHeader
                title="Orders Management"
                description="Manage and track customer orders"
                action={
                    <Button
                        variant="outlined"
                        startIcon={<FilterList />}
                        onClick={handleFilterReset}
                    >
                        Reset Filters
                    </Button>
                }
            />

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            <Card>
                <CardContent>
                    {/* Filters */}
                    <ScrollableBox direction="horizontal">
                        <Grid container spacing={2} sx={{ mb: 3, mt: 1, flexWrap: 'nowrap', minWidth: 'max-content' }}>
                            <Grid sx={{ minWidth: '220px' }}>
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
                            </Grid>
                        </Grid>
                    </ScrollableBox>

                    {/* Stats */}
                    <Box sx={{ mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <Chip label={`Total Orders: ${total}`} color="primary" variant="outlined" icon={<ShoppingCart />} />
                    </Box>

                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                            <CircularProgress />
                        </Box>
                    ) : (
                        <>
                            <TableContainer component={Paper} variant="outlined">
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Order ID</TableCell>
                                            <TableCell>Customer</TableCell>
                                            <TableCell>Date</TableCell>
                                            <TableCell>Total</TableCell>
                                            <TableCell>Status</TableCell>
                                            <TableCell align="right">Actions</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {orders.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} align="center">
                                                    <Typography color="text.secondary" sx={{ py: 2 }}>
                                                        No orders found
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            orders.map((order) => (
                                                <TableRow key={order._id} hover>
                                                    <TableCell>
                                                        <Typography variant="body2" fontWeight="medium">
                                                            {order.orderNumber}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Typography variant="body2">
                                                            {order.userId?.name || 'Unknown User'}
                                                        </Typography>
                                                        <Typography variant="caption" color="text.secondary">
                                                            {order.userId?.email}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>
                                                        {new Date(order.createdAt).toLocaleDateString()}
                                                    </TableCell>
                                                    <TableCell>
                                                        ₹{order.total.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={order.status}
                                                            color={ORDER_STATUS_COLORS[order.status]}
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <Tooltip title="View Details">
                                                            <IconButton
                                                                size="small"
                                                                onClick={() => navigate(`/orders/${order._id}`)}
                                                                color="primary"
                                                            >
                                                                <Visibility />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>

                            {totalPages > 1 && (
                                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                                    <Pagination
                                        count={totalPages}
                                        page={page}
                                        onChange={(_, newPage) => setPage(newPage)}
                                        color="primary"
                                    />
                                </Box>
                            )}
                        </>
                    )}
                </CardContent>
            </Card>
        </Box>
    );
}
