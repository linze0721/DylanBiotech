import React from 'react';
import { Paper, Typography, Box, TextField, FormControlLabel, Switch } from '@mui/material';

interface ProductInventoryProps {
    formData: {
        stock: number;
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
        <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Inventory & Status
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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
                />

                <Box sx={{ display: 'flex', gap: 4 }}>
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
        </Paper>
    );
};
