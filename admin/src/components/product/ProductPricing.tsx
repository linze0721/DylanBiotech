import React from 'react';
import { TextField, Box, Typography, Paper, InputAdornment } from '@mui/material';

interface ProductPricingProps {
    formData: {
        price: number;
        discountPercentage?: number;
    };
    handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    errors: {
        price?: string;
        discountPercentage?: string;
    };
}

export const ProductPricing: React.FC<ProductPricingProps> = ({
    formData,
    handleChange,
    errors,
}) => {
    const basePrice = formData.price || 0;
    const discount = formData.discountPercentage || 0;
    const finalPrice = discount > 0 ? basePrice * (1 - discount / 100) : basePrice;

    return (
        <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Pricing
            </Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 3 }}>
                <TextField
                    label="Base Price (MRP)"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleChange}
                    error={!!errors.price}
                    helperText={errors.price}
                    fullWidth
                    required
                    slotProps={{
                        input: {
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                        },
                    }}
                />
                <TextField
                    label="Discount Percentage"
                    name="discountPercentage"
                    type="number"
                    value={formData.discountPercentage || ''}
                    onChange={handleChange}
                    error={!!errors.discountPercentage}
                    helperText={errors.discountPercentage}
                    fullWidth
                    slotProps={{
                        input: {
                            endAdornment: <InputAdornment position="end">%</InputAdornment>,
                        },
                    }}
                />
                <TextField
                    label="Final Price"
                    value={finalPrice.toFixed(2)}
                    fullWidth
                    disabled
                    slotProps={{
                        input: {
                            startAdornment: <InputAdornment position="start">$</InputAdornment>,
                        },
                    }}
                />
            </Box>
        </Paper>
    );
};
