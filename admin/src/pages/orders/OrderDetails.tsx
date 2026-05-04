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
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import {
    ArrowBack,
    LocalShipping,
    Payment,
    Person,
    Receipt,
    Timeline,
    Description,
    AssignmentReturn,
    Cancel,
    MoneyOff
} from '@mui/icons-material';
import {
    getOrderById,
    updateOrderStatus,
    OrderStatus,
    type IOrder
} from '../../services/orderApi';
import { updateOrderReturnStatus, updateOrderTracking, adminCancelOrder, processRefund } from '../../services/adminApi';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ORDER_STATUS_COLORS: Record<OrderStatus, 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'> = {
    [OrderStatus.PENDING]: 'warning',
    [OrderStatus.CONFIRMED]: 'info',
    [OrderStatus.PROCESSING]: 'primary',
    [OrderStatus.SHIPPED]: 'secondary',
    [OrderStatus.DELIVERED]: 'success',
    [OrderStatus.CANCELLED]: 'error',
    [OrderStatus.REFUNDED]: 'error',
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

    // Cancel Dialog State
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelling, setCancelling] = useState(false);

    // Refund Dialog State
    const [refundDialogOpen, setRefundDialogOpen] = useState(false);
    const [refundAmount, setRefundAmount] = useState('');
    const [refundReason, setRefundReason] = useState('');
    const [processingRefund, setProcessingRefund] = useState(false);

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

    const handleCancelOrder = async () => {
        if (!order || !cancelReason.trim()) return;
        try {
            setCancelling(true);
            setError(null);
            const response = await adminCancelOrder(order._id, cancelReason);
            setOrder(response.order);
            setSuccess('Order cancelled successfully');
            setCancelDialogOpen(false);
            setCancelReason('');
        } catch (err: any) {
            setError(err.message || 'Failed to cancel order');
        } finally {
            setCancelling(false);
        }
    };

    const handleProcessRefund = async () => {
        if (!order || !refundReason.trim() || !refundAmount) return;
        const amount = parseFloat(refundAmount);
        if (isNaN(amount) || amount <= 0) {
            setError('Please enter a valid refund amount');
            return;
        }
        try {
            setProcessingRefund(true);
            setError(null);
            const response = await processRefund(order._id, amount, refundReason);
            setOrder(response.order);
            setSuccess(`Refund of ₹${amount.toFixed(2)} processed successfully`);
            setRefundDialogOpen(false);
            setRefundAmount('');
            setRefundReason('');
        } catch (err: any) {
            setError(err.message || 'Failed to process refund');
        } finally {
            setProcessingRefund(false);
        }
    };

    const generateInvoice = () => {
        if (!order) return;

        const doc = new jsPDF();

        // Company Info (Left Header)
        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.text('DYLAN BIOTECH', 14, 22);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('123 Business Park, Sector 62', 14, 28);
        doc.text('Noida, UP 201301', 14, 33);
        doc.text('India', 14, 38);
        doc.text('Email: support@dylanbiotech.com', 14, 43);

        // Invoice Label (Right Header)
        doc.setFontSize(30);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(200, 200, 200);
        doc.text('INVOICE', 200, 25, { align: 'right' });
        doc.setTextColor(0, 0, 0);

        // Invoice Details (Right Side below Label)
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Invoice No: INV-${order.orderNumber}`, 200, 35, { align: 'right' });
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 200, 40, { align: 'right' });
        doc.text(`Order Status: ${order.status}`, 200, 45, { align: 'right' });

        // Divider
        doc.setLineWidth(0.5);
        doc.line(14, 50, 200, 50);

        // Bill To (Left)
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Bill To:', 14, 60);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(order.shippingAddress.name.toUpperCase(), 14, 66);
        doc.text(order.shippingAddress.street, 14, 71);
        doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`, 14, 76);
        doc.text(order.shippingAddress.country, 14, 81);
        doc.text(`Phone: ${order.shippingAddress.phone}`, 14, 86);

        // Order Details (Right)
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('Order Details:', 120, 60);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Order ID: ${order._id}`, 120, 66);
        doc.text(`Order Date: ${new Date(order.createdAt).toLocaleDateString()}`, 120, 71);
        doc.text(`Payment Method: ${order.paymentInfo.method}`, 120, 76);
        doc.text(`Payment Status: ${order.paymentInfo.status}`, 120, 81);

        // Items Table
        const tableColumn = ["Item", "Quantity", "Price", "Total"];
        const tableRows: any[] = [];

        order.items.forEach(item => {
            const itemData = [
                item.productName + (item.variant ? ` (${item.variant.name})` : ''),
                item.quantity,
                `₹${item.price.toFixed(2)}`,
                `₹${(item.price * item.quantity).toFixed(2)}`
            ];
            tableRows.push(itemData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 95,
            theme: 'grid',
            headStyles: { fillColor: [66, 66, 66] },
        });

        // Totals
        const finalY = (doc as any).lastAutoTable.finalY + 10;
        const rightAlign = 190;

        doc.text(`Subtotal:`, 140, finalY);
        doc.text(`₹${order.subtotal.toFixed(2)}`, rightAlign, finalY, { align: 'right' });

        doc.text(`Tax (${(order.taxRate * 100).toFixed(0)}%):`, 140, finalY + 5);
        doc.text(`₹${order.tax.toFixed(2)}`, rightAlign, finalY + 5, { align: 'right' });

        doc.text(`Shipping:`, 140, finalY + 10);
        doc.text(`₹${order.shippingCost.toFixed(2)}`, rightAlign, finalY + 10, { align: 'right' });

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text(`Total:`, 140, finalY + 20);
        doc.text(`₹${order.total.toFixed(2)}`, rightAlign, finalY + 20, { align: 'right' });

        // Footer
        doc.setFontSize(8);
        doc.setFont('helvetica', 'italic');
        doc.text("Thank you for your business!", 105, 280, { align: 'center' });

        doc.save(`Invoice-${order.orderNumber}.pdf`);
    };

    const generateShippingLabel = () => {
        if (!order) return;

        // 4x6 inch label (101.6mm x 152.4mm)
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: [101.6, 152.4]
        });

        const width = 101.6;
        const margin = 5;

        // Border
        doc.setLineWidth(0.5);
        doc.rect(margin, margin, width - (margin * 2), 152.4 - (margin * 2));

        // Header / Service Level
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text("STANDARD SHIPPING", width / 2, 15, { align: 'center' });

        doc.setLineWidth(0.3);
        doc.line(margin, 20, width - margin, 20);

        // Sender (From)
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text("FROM:", margin + 2, 25);
        doc.setFont('helvetica', 'bold');
        doc.text("DYLAN BIOTECH", margin + 2, 30);
        doc.setFont('helvetica', 'normal');
        doc.text("123 Business Park, Sector 62", margin + 2, 34);
        doc.text("Noida, UP 201301", margin + 2, 38);
        doc.text("India", margin + 2, 42);

        doc.line(margin, 46, width - margin, 46);

        // Recipient (To)
        doc.setFontSize(10);
        doc.text("SHIP TO:", margin + 5, 55);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text(order.shippingAddress.name.toUpperCase(), margin + 10, 62);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.text(order.shippingAddress.street, margin + 10, 68);
        if (order.shippingAddress.landmark) {
            doc.text(order.shippingAddress.landmark, margin + 10, 73);
        }
        const cityLine = `${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}`;
        doc.text(cityLine, margin + 10, order.shippingAddress.landmark ? 78 : 73);
        doc.text(order.shippingAddress.country.toUpperCase(), margin + 10, order.shippingAddress.landmark ? 83 : 78);
        doc.text(`Tel: ${order.shippingAddress.phone}`, margin + 10, order.shippingAddress.landmark ? 88 : 83);

        doc.line(margin, 95, width - margin, 95);

        // Order Info & Barcode Placeholder
        doc.setFontSize(9);
        doc.text(`Order #: ${order.orderNumber}`, margin + 2, 102);
        // Date
        doc.text(`Date: ${new Date().toLocaleDateString()}`, width - margin - 2, 102, { align: 'right' });

        // Fake Barcode (just styling)
        doc.setLineWidth(10);
        doc.line(margin + 10, 120, width - margin - 10, 120);
        doc.setFontSize(8);
        doc.text(trackingNumber || "TRACKING PENDING", width / 2, 130, { align: 'center' });

        // Footer
        doc.setLineWidth(0.3);
        doc.line(margin, 135, width - margin, 135);
        doc.setFontSize(7);
        doc.text("Weight: 0.5 kg (Approx)", margin + 2, 140);
        doc.text("Thank you for shopping with us!", width / 2, 148, { align: 'center' });

        doc.save(`Label-${order.orderNumber}.pdf`);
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
                    <Button
                        variant="outlined"
                        startIcon={<LocalShipping />}
                        onClick={generateShippingLabel}
                        sx={{ mr: 2 }}
                    >
                        Print Label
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

                    {/* Cancel Order Button - Only show if order is not delivered/cancelled/refunded */}
                    {order && !order.isCancelled && order.status !== OrderStatus.DELIVERED && order.status !== OrderStatus.REFUNDED && (
                        <Card sx={{ mb: 3, border: '1px solid', borderColor: 'error.main' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom display="flex" alignItems="center" color="error">
                                    <Cancel sx={{ mr: 1 }} /> Cancel Order
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    Cancel this order and restore stock. This action cannot be undone.
                                </Typography>
                                <Button
                                    variant="outlined"
                                    color="error"
                                    fullWidth
                                    onClick={() => setCancelDialogOpen(true)}
                                >
                                    Cancel Order
                                </Button>
                            </CardContent>
                        </Card>
                    )}

                    {/* Process Refund Button - Show for delivered or cancelled orders that have payment */}
                    {order && (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELLED) && 
                     order.paymentInfo?.status === 'Paid' && (
                        <Card sx={{ mb: 3, border: '1px solid', borderColor: 'warning.main' }}>
                            <CardContent>
                                <Typography variant="h6" gutterBottom display="flex" alignItems="center" color="warning.main">
                                    <MoneyOff sx={{ mr: 1 }} /> Process Refund
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                    Process a refund for this order. Total: ₹{order.total.toFixed(2)}
                                </Typography>
                                <Button
                                    variant="outlined"
                                    color="warning"
                                    fullWidth
                                    onClick={() => setRefundDialogOpen(true)}
                                >
                                    Process Refund
                                </Button>
                            </CardContent>
                        </Card>
                    )}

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

            {/* Cancel Order Dialog */}
            <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ color: 'error.main' }}>
                    Cancel Order
                </DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Are you sure you want to cancel this order? This action cannot be undone and stock will be restored.
                    </Typography>
                    <TextField
                        fullWidth
                        label="Cancellation Reason (Required)"
                        multiline
                        rows={3}
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        required
                        error={!cancelReason.trim()}
                        helperText={!cancelReason.trim() ? 'Reason is required' : ''}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setCancelDialogOpen(false)} disabled={cancelling}>
                        Back
                    </Button>
                    <Button 
                        onClick={handleCancelOrder} 
                        variant="contained" 
                        color="error"
                        disabled={cancelling || !cancelReason.trim()}
                    >
                        {cancelling ? <CircularProgress size={20} /> : 'Cancel Order'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Process Refund Dialog */}
            <Dialog open={refundDialogOpen} onClose={() => setRefundDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ color: 'warning.main' }}>
                    Process Refund
                </DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Process a refund for order <strong>#{order?.orderNumber}</strong>. 
                        Maximum refundable amount: <strong>₹{order?.total.toFixed(2)}</strong>
                    </Typography>
                    <TextField
                        fullWidth
                        label="Refund Amount (₹)"
                        type="number"
                        value={refundAmount}
                        onChange={(e) => setRefundAmount(e.target.value)}
                        required
                        sx={{ mb: 2 }}
                        inputProps={{ min: 0, max: order?.total, step: 0.01 }}
                    />
                    <TextField
                        fullWidth
                        label="Refund Reason (Required)"
                        multiline
                        rows={2}
                        value={refundReason}
                        onChange={(e) => setRefundReason(e.target.value)}
                        required
                        error={!refundReason.trim()}
                        helperText={!refundReason.trim() ? 'Reason is required' : ''}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setRefundDialogOpen(false)} disabled={processingRefund}>
                        Back
                    </Button>
                    <Button 
                        onClick={handleProcessRefund} 
                        variant="contained" 
                        color="warning"
                        disabled={processingRefund || !refundReason.trim() || !refundAmount}
                    >
                        {processingRefund ? <CircularProgress size={20} /> : 'Process Refund'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
