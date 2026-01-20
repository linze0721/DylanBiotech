import React from 'react';
import { TextField, Box } from '@mui/material';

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
    quickMode?: boolean;
}

export const ProductBasicInfo: React.FC<ProductBasicInfoProps> = ({
    formData,
    handleChange,
    errors,
    quickMode = false,
}) => {
    return (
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
            {!quickMode && (
                <>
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
                    <TextField
                        label="Size Chart URL (Optional)"
                        name="sizeChart"
                        value={(formData as any).sizeChart || ''}
                        onChange={handleChange}
                        fullWidth
                        helperText="Provide a direct link to the size chart image"
                    />
                </>
            )}
        </Box>
    );
};
