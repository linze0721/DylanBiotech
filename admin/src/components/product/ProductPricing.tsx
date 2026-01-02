import React from 'react';
import { TextField, Box, InputAdornment } from '@mui/material';

interface ProductPricingProps {
    formData: {
        price: number; // Selling Price
        originalPrice?: number; // MRP
        costPrice?: number; // Cost Price
        discountPercentage?: number;
    };
    handlePriceCalculation: (field: 'price' | 'originalPrice' | 'discountPercentage' | 'costPrice', value: number) => void;
    errors: {
        price?: string;
        discountPercentage?: string;
    };
}

export const ProductPricing: React.FC<ProductPricingProps> = ({
    formData,
    handlePriceCalculation,
    errors,
}) => {
    return (
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 3 }}>
            <TextField
                label="Original Price (MRP)"
                name="originalPrice"
                type="number"
                value={formData.originalPrice || ''}
                onChange={(e) => handlePriceCalculation('originalPrice', parseFloat(e.target.value))}
                fullWidth
                slotProps={{
                    input: {
                        startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    },
                }}
            />
            <TextField
                label="Discount Percentage"
                name="discountPercentage"
                type="number"
                value={formData.discountPercentage || ''}
                onChange={(e) => handlePriceCalculation('discountPercentage', parseFloat(e.target.value))}
                error={!!errors.discountPercentage}
                helperText={errors.discountPercentage}
                fullWidth
                inputProps={{ min: 0, max: 100 }}
                slotProps={{
                    input: {
                        endAdornment: <InputAdornment position="end">%</InputAdornment>,
                    },
                }}
            />
            <TextField
                label="Selling Price"
                name="price"
                type="number"
                value={formData.price}
                onChange={(e) => handlePriceCalculation('price', parseFloat(e.target.value))}
                error={!!errors.price}
                helperText={errors.price}
                fullWidth
                required
                slotProps={{
                    input: {
                        startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    },
                }}
            />
            <TextField
                label="Cost Price"
                name="costPrice"
                type="number"
                value={formData.costPrice || ''}
                onChange={(e) => handlePriceCalculation('costPrice', parseFloat(e.target.value))}
                fullWidth
                slotProps={{
                    input: {
                        startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    },
                }}
            />
        </Box>
    );
};
