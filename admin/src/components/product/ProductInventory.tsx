import React from 'react';
import { Box, TextField, FormControlLabel, Switch, InputAdornment } from '@mui/material';
import { FiPackage, FiAlertTriangle, FiShoppingCart } from 'react-icons/fi';

interface ProductInventoryProps {
    formData: {
        stock: number;
        lowStockThreshold?: number;
        maxOrderQuantity?: number;
        isActive: boolean;
        featured: boolean;
    };
    handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    errors: {
        stock?: string;
    };
}

export const ProductInventory: React.FC<ProductInventoryProps> = ({
    formData,
    handleChange,
    errors,
}) => {
    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            {/* Stock Row */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
                <TextField
                    label="Stock Quantity"
                    name="stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleChange}
                    error={!!errors.stock}
                    helperText={errors.stock}
                    fullWidth
                    required
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><FiPackage /></InputAdornment>,
                    }}
                />

                <TextField
                    label="Low Stock Alert"
                    name="lowStockThreshold"
                    type="number"
                    value={formData.lowStockThreshold || ''}
                    onChange={handleChange}
                    fullWidth
                    helperText="Alert when stock falls below"
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><FiAlertTriangle /></InputAdornment>,
                    }}
                />

                <TextField
                    label="Max Order Qty"
                    name="maxOrderQuantity"
                    type="number"
                    value={formData.maxOrderQuantity || ''}
                    onChange={handleChange}
                    fullWidth
                    helperText="Limit per customer order"
                    InputProps={{
                        startAdornment: <InputAdornment position="start"><FiShoppingCart /></InputAdornment>,
                    }}
                />
            </Box>

            {/* Status Toggles */}
            <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                <FormControlLabel
                    control={
                        <Switch
                            checked={formData.isActive}
                            onChange={handleChange}
                            name="isActive"
                            color="primary"
                        />
                    }
                    label="Active (Visible to customers)"
                />

                <FormControlLabel
                    control={
                        <Switch
                            checked={formData.featured}
                            onChange={handleChange}
                            name="featured"
                            color="secondary"
                        />
                    }
                    label="Featured Product"
                />
            </Box>
        </Box>
    );
};
