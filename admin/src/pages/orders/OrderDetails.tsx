import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Button,
    Grid,
    Divider,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Alert,
    CircularProgress,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Stack,
} from '@mui/material';
import {
    ArrowBack,
    LocalShipping,
    Payment,
    Person,
    Receipt,
    Timeline,
    Description,
    AssignmentReturn
} from '@mui/icons-material';
import {
    getOrderById,
    updateOrderStatus,
    OrderStatus,
    type IOrder
} from '../../services/orderApi';
import { updateOrderReturnStatus, updateOrderTracking } from '../../services/adminApi';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ORDER_STATUS_COLORS: Record<OrderStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
    [OrderStatus.PENDING]: 'warning',
    [OrderStatus.CONFIRMED]: 'info',
    [OrderStatus.PROCESSING]: 'primary',
    [OrderStatus.SHIPPED]: 'secondary',
    [OrderStatus.DELIVERED]: 'success',
    [OrderStatus.CANCELLED]: 'error',
};

export default function OrderDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [order, setOrder] = useState<IOrder | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    // Status Update State
    const [newStatus, setNewStatus] = useState<OrderStatus | ''>('');
    const [trackingNumber, setTrackingNumber] = useState('');
    const [updateNote, setUpdateNote] = useState('');
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        if (id) {
            loadOrder(id);
        }
    }, [id]);

    const loadOrder = async (orderId: string) => {
        try {
            setLoading(true);
            setError(null);
            const response = await getOrderById(orderId);
            setOrder(response.order);
            setNewStatus(response.order.status);
            setTrackingNumber(response.order.trackingNumber || '');
        } catch (err: any) {
            setError(err.message || 'Failed to load order details');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async () => {
        if (!order || !newStatus) return;

        try {
            setUpdating(true);
            setError(null);
            setSuccess(null);

            const response = await updateOrderStatus(order._id, {
                status: newStatus,
                trackingNumber: trackingNumber || undefined,
                note: updateNote || undefined,
            });

            if (trackingNumber) {
                await updateOrderTracking(order._id, {
                    carrier: 'Other', // You can add a carrier selection if needed
                    trackingNumber,
                    trackingUrl: ''
                });
            }

            setOrder(response.order);
            setSuccess('Order status updated successfully');
            setUpdateNote('');
        } catch (err: any) {
            setError(err.message || 'Failed to update order status');
        } finally {
            setUpdating(false);
        }
    };

    const handleReturnUpdate = async (status: string, note?: string) => {
        if (!order) return;
        try {
            setUpdating(true);
            const response = await updateOrderReturnStatus(order._id, status, note);
            setOrder(response.order);
            setSuccess('Return status updated successfully');
        } catch (err: any) {
            setError(err.message || 'Failed to update return status');
        } finally {
            setUpdating(false);
        }
    };

    const generateInvoice = () => {
        if (!order) return;

        const doc = new jsPDF();

        // Header
        doc.setFontSize(20);
        doc.text('INVOICE', 105, 20, { align: 'center' });

        doc.setFontSize(10);
        doc.text(`Order #: ${order.orderNumber}`, 14, 30);
        doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 14, 35);
        doc.text(`Status: ${order.status}`, 14, 40);

        // Customer Info
        doc.text(`Bill To:`, 14, 50);
        doc.text(`${order.shippingAddress.name}`, 14, 55);
        doc.text(`${order.shippingAddress.street}`, 14, 60);
        doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`, 14, 65);
        doc.text(`Phone: ${order.shippingAddress.phone}`, 14, 70);

        // Items Table
        const tableColumn = ["Item", "Quantity", "Price", "Total"];
        const tableRows: any[] = [];

        order.items.forEach(item => {
            const itemData = [
                item.productName + (item.variant ? ` (${item.variant.name})` : ''),
                item.quantity,
                `$${item.price.toFixed(2)}`,
                `$${(item.price * item.quantity).toFixed(2)}`
            ];
            tableRows.push(itemData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 80,
        });

        // Totals
        const finalY = (doc as any).lastAutoTable.finalY + 10;
        doc.text(`Subtotal: $${order.subtotal.toFixed(2)}`, 140, finalY);
        doc.text(`Tax: $${order.tax.toFixed(2)}`, 140, finalY + 5);
        doc.text(`Shipping: $${order.shippingCost.toFixed(2)}`, 140, finalY + 10);
        doc.setFontSize(12);
        doc.text(`Total: $${order.total.toFixed(2)}`, 140, finalY + 20);

        doc.save(`Invoice-${order.orderNumber}.pdf`);
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    if (!order) {
        return (
            <Box sx={{ p: 4 }}>
                <Alert severity="error">Order not found</Alert>
                <Button startIcon={<ArrowBack />} onClick={() => navigate('/admin/orders')} sx={{ mt: 2 }}>
                    Back to Orders
                </Button>
            </Box>
        );
    }

    return (
        <Box>
            <Button
                startIcon={<ArrowBack />}
                onClick={() => navigate('/admin/orders')}
                sx={{ mb: 3 }}
            >
                Back to Orders
            </Button>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    Order #{order.orderNumber}
                </Typography>
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<Description />}
                        onClick={generateInvoice}
                        sx={{ mr: 2 }}
                    >
                        Download Invoice
                    </Button>
                    <Chip
                        label={order.status}
                        color={ORDER_STATUS_COLORS[order.status]}
                        sx={{ fontSize: '1rem', px: 1 }}
                    />
                </Box>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
                    {success}
                </Alert>
            )}

            <Grid container spacing={3}>
                {/* Left Column - Order Info */}
                <Grid size={{ xs: 12, md: 8 }}>
                    {/* Order Items */}
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                                <Receipt sx={{ mr: 1 }} /> Order Items
                            </Typography>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Product</TableCell>
                                            <TableCell align="center">Quantity</TableCell>
                                            <TableCell align="right">Price</TableCell>
                                            <TableCell align="right">Total</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {order.items.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell>
                                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                        <img
                                                            src={item.productImage}
                                                            alt={item.productName}
                                                            style={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 4, marginRight: 16 }}
                                                        />
                                                        <Box>
                                                            <Typography variant="body2" fontWeight="medium">
                                                                {item.productName}
                                                            </Typography>
                                                            {item.variant && (
                                                                <Typography variant="caption" color="text.secondary">
                                                                    Variant: {item.variant.name}
                                                                </Typography>
                                                            )}
                                                            <Typography variant="caption" display="block" color="text.secondary">
                                                                Brand: {item.brand}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                </TableCell>
                                                <TableCell align="center">{item.quantity}</TableCell>
                                                <TableCell align="right">₹{item.price.toFixed(2)}</TableCell>
                                                <TableCell align="right">₹{(item.price * item.quantity).toFixed(2)}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                                <Box sx={{ width: 250 }}>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography color="text.secondary">Subtotal:</Typography>
                                        <Typography>₹{order.subtotal.toFixed(2)}</Typography>
                                    </Stack>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography color="text.secondary">Tax ({(order.taxRate * 100).toFixed(0)}%):</Typography>
                                        <Typography>₹{order.tax.toFixed(2)}</Typography>
                                    </Stack>
                                    <Stack direction="row" justifyContent="space-between" mb={1}>
                                        <Typography color="text.secondary">Shipping:</Typography>
                                        <Typography>₹{order.shippingCost.toFixed(2)}</Typography>
                                    </Stack>
                                    <Divider sx={{ my: 1 }} />
                                    <Stack direction="row" justifyContent="space-between">
                                        <Typography variant="subtitle1" fontWeight="bold">Total:</Typography>
                                        <Typography variant="subtitle1" fontWeight="bold">₹{order.total.toFixed(2)}</Typography>
                                    </Stack>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>

                    {/* Status History */}
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                                <Timeline sx={{ mr: 1 }} /> Order Timeline
                            </Typography>
                            <Stack spacing={2}>
                                {order.statusHistory.slice().reverse().map((history, index) => (
                                    <Box key={index} sx={{ display: 'flex', gap: 2 }}>
                                        <Box sx={{ minWidth: 150 }}>
                                            <Typography variant="caption" color="text.secondary">
                                                {new Date(history.timestamp).toLocaleString()}
                                            </Typography>
                                        </Box>
                                        <Box>
                                            <Chip
                                                label={history.status}
                                                color={ORDER_STATUS_COLORS[history.status]}
                                                size="small"
                                                sx={{ mb: 0.5 }}
                                            />
                                            {history.note && (
                                                <Typography variant="body2" color="text.secondary">
                                                    {history.note}
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>
                                ))}
                            </Stack>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Right Column - Customer & Admin Actions */}
                <Grid size={{ xs: 12, md: 4 }}>
                    {/* Status Management */}
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Update Status
                            </Typography>
                            <FormControl fullWidth sx={{ mb: 2 }}>
                                <InputLabel>Status</InputLabel>
                                <Select
                                    value={newStatus}
                                    label="Status"
                                    onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
                                >
                                    {Object.values(OrderStatus).map((status) => (
                                        <MenuItem key={status} value={status}>
                                            {status}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {(newStatus === OrderStatus.SHIPPED || newStatus === OrderStatus.DELIVERED) && (
                                <TextField
                                    fullWidth
                                    label="Tracking Number"
                                    value={trackingNumber}
                                    onChange={(e) => setTrackingNumber(e.target.value)}
                                    sx={{ mb: 2 }}
                                />
                            )}

                            <TextField
                                fullWidth
                                label="Note (Optional)"
                                multiline
                                rows={2}
                                value={updateNote}
                                onChange={(e) => setUpdateNote(e.target.value)}
                                sx={{ mb: 2 }}
                            />

                            <Button
                                variant="contained"
                                fullWidth
                                onClick={handleStatusUpdate}
                                disabled={updating}
                            >
                                {updating ? <CircularProgress size={24} /> : 'Update Status'}
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Return (RMA) Management */}
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                                <AssignmentReturn sx={{ mr: 1 }} /> Return / Refund
                            </Typography>

                            <Box sx={{ mb: 2 }}>
                                <Typography variant="subtitle2">Current Return Status</Typography>
                                <Chip
                                    label={(order as any).returnInfo?.status || 'None'}
                                    color={(order as any).returnInfo?.status === 'Approved' ? 'success' : 'default'}
                                    size="small"
                                />
                            </Box>

                            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                                <InputLabel>Update Return Status</InputLabel>
                                <Select
                                    label="Update Return Status"
                                    defaultValue=""
                                    onChange={(e) => handleReturnUpdate(e.target.value)}
                                >
                                    <MenuItem value="Requested">Requested</MenuItem>
                                    <MenuItem value="Approved">Approved</MenuItem>
                                    <MenuItem value="Rejected">Rejected</MenuItem>
                                    <MenuItem value="Completed">Completed</MenuItem>
                                </Select>
                            </FormControl>
                        </CardContent>
                    </Card>

                    {/* Customer Info */}
                    <Card sx={{ mb: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                                <Person sx={{ mr: 1 }} /> Customer Details
                            </Typography>
                            <Typography variant="subtitle2">Name</Typography>
                            <Typography variant="body2" paragraph>{order.userId?.name || 'N/A'}</Typography>

                            <Typography variant="subtitle2">Email</Typography>
                            <Typography variant="body2" paragraph>{order.userId?.email || 'N/A'}</Typography>

                            <Divider sx={{ my: 2 }} />

                            <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                                <LocalShipping sx={{ mr: 1 }} /> Shipping Address
                            </Typography>
                            <Typography variant="body2">
                                {order.shippingAddress.name}<br />
                                {order.shippingAddress.street}<br />
                                {order.shippingAddress.landmark && <>{order.shippingAddress.landmark}<br /></>}
                                {order.shippingAddress.city}, {order.shippingAddress.state}<br />
                                {order.shippingAddress.zipCode}<br />
                                {order.shippingAddress.country}<br />
                                Phone: {order.shippingAddress.phone}
                            </Typography>
                        </CardContent>
                    </Card>

                    {/* Payment Info */}
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                                <Payment sx={{ mr: 1 }} /> Payment Info
                            </Typography>
                            <Typography variant="subtitle2">Method</Typography>
                            <Typography variant="body2" paragraph>{order.paymentInfo.method}</Typography>

                            <Typography variant="subtitle2">Status</Typography>
                            <Chip
                                label={order.paymentInfo.status}
                                color={order.paymentInfo.status === 'Paid' ? 'success' : 'warning'}
                                size="small"
                                sx={{ mb: 2 }}
                            />

                            {order.paymentInfo.transactionId && (
                                <>
                                    <Typography variant="subtitle2">Transaction ID</Typography>
                                    <Typography variant="body2" paragraph>{order.paymentInfo.transactionId}</Typography>
                                </>
                            )}

                            {order.paymentInfo.paidAt && (
                                <>
                                    <Typography variant="subtitle2">Paid At</Typography>
                                    <Typography variant="body2">
                                        {new Date(order.paymentInfo.paidAt).toLocaleString()}
                                    </Typography>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
}
