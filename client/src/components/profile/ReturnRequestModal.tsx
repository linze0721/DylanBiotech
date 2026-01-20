import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    MenuItem,
    Typography,
    Alert
} from '@mui/material';
import { apiFetch } from '@/utils/apiFetch';

interface ReturnRequestModalProps {
    open: boolean;
    onClose: () => void;
    orderId: string;
    onSuccess: () => void;
}

const RETURN_REASONS = [
    'Size Issue - Too Small',
    'Size Issue - Too Large',
    'Defective Item',
    'Wrong Item Received',
    'Quality Not As Expected',
    'Changed My Mind',
    'Other'
];

export const ReturnRequestModal: React.FC<ReturnRequestModalProps> = ({
    open,
    onClose,
    orderId,
    onSuccess
}) => {
    const [reason, setReason] = useState('');
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async () => {
        if (!reason) {
            setError('Please select a return reason');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const res = await apiFetch(`/orders/${orderId}/return-request`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ reason, comment })
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Failed to submit return request');
            }

            onSuccess();
            onClose();
        } catch (err: any) {
            setError(err.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>Request Return</DialogTitle>
            <DialogContent dividers>
                {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                <Typography variant="body2" color="text.secondary" paragraph>
                    We are sorry that you are not satisfied with your order. Please let us know why you would like to return it.
                </Typography>

                <TextField
                    select
                    label="Reason for Return"
                    fullWidth
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    sx={{ mb: 3, mt: 1 }}
                    required
                >
                    {RETURN_REASONS.map((option) => (
                        <MenuItem key={option} value={option}>
                            {option}
                        </MenuItem>
                    ))}
                </TextField>

                <TextField
                    label="Additional Comments (Optional)"
                    fullWidth
                    multiline
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Please provide more details about the issue..."
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    color="primary"
                    disabled={loading}
                >
                    {loading ? 'Submitting...' : 'Submit Request'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
