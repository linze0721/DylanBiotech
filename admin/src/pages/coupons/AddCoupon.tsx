import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Button,
    TextField,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Switch,
    InputAdornment,
} from '@mui/material';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../../utils/apiFetch';

interface CouponData {
    code: string;
    type: 'PERCENTAGE' | 'FIXED_AMOUNT';
    value: number;
    minPurchaseAmount: number;
    maxDiscountAmount?: number;
    startDate: string;
    endDate: string;
    usageLimit: number;
    isActive: boolean;
}

export default function AddCoupon() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [formData, setFormData] = useState<CouponData>({
        code: '',
        type: 'PERCENTAGE',
        value: 0,
        minPurchaseAmount: 0,
        maxDiscountAmount: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        usageLimit: 0,
        isActive: true,
    });

    useEffect(() => {
        if (isEditMode) {
            fetchCoupon();
        }
    }, [id]);

    const fetchCoupon = async () => {
        try {
            const data = await apiFetch<CouponData>(`/coupons/${id}`);
            setFormData({
                ...data,
                startDate: data.startDate.split('T')[0],
                endDate: data.endDate.split('T')[0],
            });
        } catch (error) {
            console.error('Failed to fetch coupon:', error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const url = isEditMode ? `/coupons/${id}` : '/coupons';
            const method = isEditMode ? 'PUT' : 'POST';

            await apiFetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            navigate('/admin/coupons');
        } catch (error) {
            console.error('Failed to save coupon:', error);
            alert('Failed to save coupon');
        }
    };

    return (
        <Box maxWidth="md" mx="auto">
            <Button startIcon={<FiArrowLeft />} onClick={() => navigate('/admin/coupons')} sx={{ mb: 2 }}>
                Back to Coupons
            </Button>

            <Paper component="form" onSubmit={handleSubmit} sx={{ p: 4 }}>
                <Typography variant="h5" fontWeight="bold" mb={3}>
                    {isEditMode ? 'Edit Coupon' : 'Create New Coupon'}
                </Typography>

                <Grid container spacing={3}>
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Coupon Code"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            fullWidth
                            required
                            helperText="Uppercase, unique code (e.g. SUMMER2025)"
                            inputProps={{ style: { textTransform: 'uppercase' } }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <FormControl fullWidth>
                            <InputLabel>Discount Type</InputLabel>
                            <Select
                                name="type"
                                value={formData.type}
                                label="Discount Type"
                                onChange={handleChange}
                            >
                                <MenuItem value="PERCENTAGE">Percentage (%)</MenuItem>
                                <MenuItem value="FIXED_AMOUNT">Fixed Amount ($)</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Discount Value"
                            name="value"
                            type="number"
                            value={formData.value}
                            onChange={handleChange}
                            fullWidth
                            required
                            InputProps={{
                                endAdornment: <InputAdornment position="end">{formData.type === 'PERCENTAGE' ? '%' : '$'}</InputAdornment>,
                            }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Minimum Purchase Amount"
                            name="minPurchaseAmount"
                            type="number"
                            value={formData.minPurchaseAmount}
                            onChange={handleChange}
                            fullWidth
                            InputProps={{
                                startAdornment: <InputAdornment position="start">$</InputAdornment>,
                            }}
                        />
                    </Grid>

                    {formData.type === 'PERCENTAGE' && (
                        <Grid size={{ xs: 12, md: 6 }}>
                            <TextField
                                label="Max Discount Amount"
                                name="maxDiscountAmount"
                                type="number"
                                value={formData.maxDiscountAmount}
                                onChange={handleChange}
                                fullWidth
                                helperText="Optional cap for percentage discounts"
                                InputProps={{
                                    startAdornment: <InputAdornment position="start">$</InputAdornment>,
                                }}
                            />
                        </Grid>
                    )}

                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Usage Limit"
                            name="usageLimit"
                            type="number"
                            value={formData.usageLimit}
                            onChange={handleChange}
                            fullWidth
                            helperText="Leave 0 for unlimited"
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="Start Date"
                            name="startDate"
                            type="date"
                            value={formData.startDate}
                            onChange={handleChange}
                            fullWidth
                            required
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            label="End Date"
                            name="endDate"
                            type="date"
                            value={formData.endDate}
                            onChange={handleChange}
                            fullWidth
                            required
                            InputLabelProps={{ shrink: true }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.isActive}
                                    onChange={handleChange}
                                    name="isActive"
                                    color="primary"
                                />
                            }
                            label="Active"
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <Button
                            type="submit"
                            variant="contained"
                            size="large"
                            startIcon={<FiSave />}
                            sx={{
                                mt: 2,
                                background: 'linear-gradient(45deg, #6366f1 30%, #8b5cf6 90%)',
                                color: 'white',
                            }}
                        >
                            {isEditMode ? 'Update Coupon' : 'Create Coupon'}
                        </Button>
                    </Grid>
                </Grid>
            </Paper>
        </Box>
    );
}
