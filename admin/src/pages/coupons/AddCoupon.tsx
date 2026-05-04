import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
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
import { createCoupon, updateCoupon, getCouponById, type CreateCouponData } from '../../services/couponApi';

export default function AddCoupon() {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [formData, setFormData] = useState<CreateCouponData>({
        code: '',
        type: 'PERCENTAGE',
        value: 0,
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        usageLimit: 0,
        isActive: true,
        minPurchaseAmount: 0,
        maxDiscountAmount: 0,
    } as CreateCouponData);

    useEffect(() => {
        if (isEditMode && id) {
            fetchCoupon(id);
        }
    }, [id]);

    const fetchCoupon = async (couponId: string) => {
        try {
            const data = await getCouponById(couponId);
            setFormData({
                code: data.code,
                type: data.type,
                value: data.value,
                startDate: new Date(data.startDate).toISOString().split('T')[0],
                endDate: new Date(data.endDate).toISOString().split('T')[0],
                usageLimit: data.usageLimit || 0,
                isActive: data.isActive,
                minPurchaseAmount: data.minPurchaseAmount || 0,
                maxDiscountAmount: data.maxDiscountAmount || 0,
            } as CreateCouponData);
        } catch (error) {
            console.error('Failed to fetch coupon:', error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any) => {
        const { name, value, type, checked } = e.target;

        let parsedValue = value;
        if (type === 'number') {
            parsedValue = value === '' ? 0 : Number(value);
        } else if (type === 'checkbox') {
            parsedValue = checked;
        }

        setFormData(prev => ({
            ...prev,
            [name]: parsedValue
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const dataToSubmit = {
                ...formData,
                startDate: new Date(formData.startDate).toISOString(),
                endDate: new Date(formData.endDate).toISOString(),
            };

            // Remove maxDiscountAmount if type is FIXED_AMOUNT to prevent validation errors
            if (dataToSubmit.type === 'FIXED_AMOUNT') {
                delete dataToSubmit.maxDiscountAmount;
            }

            if (isEditMode && id) {
                await updateCoupon(id, dataToSubmit);
            } else {
                await createCoupon(dataToSubmit);
            }
            toast.success(`Coupon ${isEditMode ? 'updated' : 'created'} successfully`);
            navigate('/admin/coupons');
        } catch (error) {
            console.error('Failed to save coupon:', error);
            toast.error('Failed to save coupon');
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
                                <MenuItem value="FIXED_AMOUNT">Fixed Amount (₹)</MenuItem>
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
                                endAdornment: <InputAdornment position="end">{formData.type === 'PERCENTAGE' ? '%' : '₹'}</InputAdornment>,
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
                                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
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
                                    startAdornment: <InputAdornment position="start">₹</InputAdornment>,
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
