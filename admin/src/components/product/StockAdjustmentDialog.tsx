/**
 * Stock Adjustment Dialog
 * 
 * WORKFLOW: Manual Stock Adjustment
 * ================================
 * 
 * PURPOSE:
 * Allows admins to manually adjust stock levels for products or variants
 * with a required reason for audit trail.
 * 
 * USE CASES:
 * - Correct stock discrepancies after physical count
 * - Add stock from new shipments
 * - Remove damaged/expired inventory
 * - Adjust for returns that don't go back to stock
 * 
 * FLOW:
 * Admin clicks "Adjust Stock" → Dialog opens → Enters adjustment amount 
 * → Provides reason → Confirms → Stock updated + Log created
 * 
 * VALIDATION:
 * - Adjustment cannot be zero
 * - Reason is required (min 5 chars)
 * - New stock cannot be negative (enforced by backend)
 * 
 * AUDIT TRAIL:
 * Every adjustment creates an InventoryLog entry with:
 * - Previous stock, new stock, change amount
 * - Reason provided
 * - Admin who made the change
 * - Timestamp
 */

import { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Typography,
    Box,
    Alert,
    CircularProgress,
} from '@mui/material';
import { FiPlus, FiMinus } from 'react-icons/fi';
import { adjustStock } from '../../services/adminApi';

interface StockAdjustmentDialogProps {
    open: boolean;
    onClose: () => void;
    productId: string;
    productName: string;
    currentStock: number;
    variantSku?: string;
    variantName?: string;
    onSuccess: () => void;
}

export default function StockAdjustmentDialog({
    open,
    onClose,
    productId,
    productName,
    currentStock,
    variantSku,
    variantName,
    onSuccess,
}: StockAdjustmentDialogProps) {
    const [adjustment, setAdjustment] = useState('');
    const [reason, setReason] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        const adjustmentNum = parseInt(adjustment, 10);
        
        if (isNaN(adjustmentNum) || adjustmentNum === 0) {
            setError('Please enter a valid adjustment amount (cannot be zero)');
            return;
        }

        if (reason.trim().length < 5) {
            setError('Please provide a detailed reason (min 5 characters)');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            
            await adjustStock(productId, adjustmentNum, reason.trim(), variantSku);
            
            onSuccess();
            handleClose();
        } catch (err: any) {
            setError(err.message || 'Failed to adjust stock');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            setAdjustment('');
            setReason('');
            setError(null);
            onClose();
        }
    };

    const newStock = currentStock + (parseInt(adjustment, 10) || 0);
    const isIncrease = (parseInt(adjustment, 10) || 0) > 0;

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                Adjust Stock
            </DialogTitle>
            <DialogContent>
                <Typography variant="subtitle1" gutterBottom>
                    {productName}
                    {variantName && (
                        <Typography component="span" variant="body2" color="text.secondary">
                            {' '}— {variantName}
                        </Typography>
                    )}
                </Typography>

                <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                        Current Stock
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                        {currentStock}
                    </Typography>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <TextField
                    fullWidth
                    label="Adjustment Amount"
                    type="number"
                    value={adjustment}
                    onChange={(e) => setAdjustment(e.target.value)}
                    helperText="Use positive numbers to add stock, negative to remove"
                    sx={{ mb: 2 }}
                    autoFocus
                    InputProps={{
                        startAdornment: isIncrease ? (
                            <FiPlus color="green" />
                        ) : (
                            <FiMinus color="red" />
                        ),
                    }}
                />

                {adjustment && !isNaN(parseInt(adjustment, 10)) && (
                    <Box sx={{ mb: 2, p: 2, bgcolor: isIncrease ? 'success.light' : 'error.light', borderRadius: 1 }}>
                        <Typography variant="body2" color="text.secondary">
                            New Stock Will Be:
                        </Typography>
                        <Typography variant="h5" fontWeight="bold" color={isIncrease ? 'success.dark' : 'error.dark'}>
                            {newStock}
                        </Typography>
                    </Box>
                )}

                <TextField
                    fullWidth
                    label="Reason for Adjustment"
                    multiline
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    helperText="Required for audit trail (e.g., 'Physical count correction', 'New shipment received')"
                    required
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={loading}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={loading || !adjustment || !reason.trim()}
                >
                    {loading ? <CircularProgress size={20} /> : 'Adjust Stock'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
