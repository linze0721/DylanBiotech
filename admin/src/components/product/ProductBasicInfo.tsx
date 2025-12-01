import React from 'react';
import { TextField, Box, Typography, Paper } from '@mui/material';

interface ProductBasicInfoProps {
    formData: {
        name: string;
        brand: string;
        description: string;
    };
    handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
    errors: {
        name?: string;
        brand?: string;
        description?: string;
    };
}

export const ProductBasicInfo: React.FC<ProductBasicInfoProps> = ({
    formData,
    handleChange,
    errors,
}) => {
    return (
        <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Basic Information
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField
                    label="Product Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    error={!!errors.name}
                    helperText={errors.name}
                    fullWidth
                    required
                />
                <TextField
                    label="Brand"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    error={!!errors.brand}
                    helperText={errors.brand}
                    fullWidth
                    required
                />
                <TextField
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    error={!!errors.description}
                    helperText={errors.description}
                    fullWidth
                    multiline
                    rows={4}
                    required
                />
            </Box>
        </Paper>
    );
};
