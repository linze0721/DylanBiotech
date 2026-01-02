import React from 'react';
import {
    Box,
    Typography,
    TextField,
    Button,
    IconButton,
    Divider,
    Stack,
} from '@mui/material';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import type { ProductSpecifications as ProductSpecificationsType } from '../../types/product';

interface ProductSpecificationsProps {
    specifications: ProductSpecificationsType;
    onChange: (specs: ProductSpecificationsType) => void;
}

export const ProductSpecifications: React.FC<ProductSpecificationsProps> = ({
    specifications,
    onChange,
}) => {
    // Handle additional info change
    const handleAdditionalInfoChange = (field: string, value: string) => {
        onChange({
            ...specifications,
            additionalInfo: {
                ...specifications.additionalInfo,
                [field]: value,
            },
        });
    };

    // Add key feature
    const handleAddKeyFeature = () => {
        const features = specifications.keyFeatures || [];
        onChange({
            ...specifications,
            keyFeatures: [...features, ''],
        });
    };

    // Remove key feature
    const handleRemoveKeyFeature = (index: number) => {
        const features = specifications.keyFeatures || [];
        onChange({
            ...specifications,
            keyFeatures: features.filter((_, i) => i !== index),
        });
    };

    // Update key feature
    const handleKeyFeatureChange = (index: number, value: string) => {
        const features = specifications.keyFeatures || [];
        const updated = [...features];
        updated[index] = value;
        onChange({
            ...specifications,
            keyFeatures: updated,
        });
    };

    return (
        <Box>
            {/* Additional Information */}
            <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" fontWeight="medium" sx={{ mb: 2 }}>
                    Additional Information
                </Typography>
                <Stack spacing={2}>
                    <TextField
                        label="Manufacturer"
                        value={specifications.additionalInfo?.manufacturer || ''}
                        onChange={(e) => handleAdditionalInfoChange('manufacturer', e.target.value)}
                        fullWidth
                        size="small"
                        placeholder="e.g., Lux Industries Ltd, 39, K.K. Tagore St..."
                        multiline
                        rows={2}
                    />
                    <TextField
                        label="Packer"
                        value={specifications.additionalInfo?.packer || ''}
                        onChange={(e) => handleAdditionalInfoChange('packer', e.target.value)}
                        fullWidth
                        size="small"
                        multiline
                        rows={2}
                    />
                    <TextField
                        label="Importer"
                        value={specifications.additionalInfo?.importer || ''}
                        onChange={(e) => handleAdditionalInfoChange('importer', e.target.value)}
                        fullWidth
                        size="small"
                        multiline
                        rows={2}
                    />
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
                        <TextField
                            label="Item Weight"
                            value={specifications.additionalInfo?.itemWeight || ''}
                            onChange={(e) => handleAdditionalInfoChange('itemWeight', e.target.value)}
                            fullWidth
                            size="small"
                            placeholder="e.g., 400 g"
                        />
                        <TextField
                            label="Dimensions (L x W x H)"
                            value={specifications.additionalInfo?.dimensions || ''}
                            onChange={(e) => handleAdditionalInfoChange('dimensions', e.target.value)}
                            fullWidth
                            size="small"
                            placeholder="e.g., 22 x 18 x 2 cm"
                        />
                        <TextField
                            label="Net Quantity"
                            value={specifications.additionalInfo?.netQuantity || ''}
                            onChange={(e) => handleAdditionalInfoChange('netQuantity', e.target.value)}
                            fullWidth
                            size="small"
                            placeholder="e.g., 1 Count"
                        />
                        <TextField
                            label="Model Number"
                            value={specifications.additionalInfo?.modelNumber || ''}
                            onChange={(e) => handleAdditionalInfoChange('modelNumber', e.target.value)}
                            fullWidth
                            size="small"
                            placeholder="e.g., 0123-SHWFRS-03-01"
                        />
                    </Box>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
                        <TextField
                            label="Generic Name"
                            value={specifications.additionalInfo?.genericName || ''}
                            onChange={(e) => handleAdditionalInfoChange('genericName', e.target.value)}
                            fullWidth
                            size="small"
                            placeholder="e.g., Polo, T-Shirt, Jeans"
                        />
                        <TextField
                            select
                            label="Country of Origin"
                            value={specifications.additionalInfo?.countryOfOrigin || ''}
                            onChange={(e) => handleAdditionalInfoChange('countryOfOrigin', e.target.value)}
                            fullWidth
                            size="small"
                            SelectProps={{ native: true }}
                            InputLabelProps={{ shrink: true }}
                        >
                            <option value="">Select Country</option>
                            <option value="India">India</option>
                            <option value="China">China</option>
                            <option value="Bangladesh">Bangladesh</option>
                            <option value="Vietnam">Vietnam</option>
                            <option value="Turkey">Turkey</option>
                            <option value="USA">USA</option>
                        </TextField>
                    </Box>
                </Stack>
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Key Features */}
            <Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle1" fontWeight="medium">
                        Key Features (About this item)
                    </Typography>
                    <Button
                        size="small"
                        startIcon={<FiPlus />}
                        onClick={handleAddKeyFeature}
                        disabled={(specifications.keyFeatures?.length || 0) >= 20}
                    >
                        Add Feature
                    </Button>
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {specifications.keyFeatures?.map((feature, index) => (
                        <Box key={index} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                            <Typography sx={{ mt: 1, minWidth: '24px', color: 'text.secondary' }}>
                                {index + 1}.
                            </Typography>
                            <TextField
                                value={feature}
                                onChange={(e) => handleKeyFeatureChange(index, e.target.value)}
                                fullWidth
                                size="small"
                                placeholder="e.g., Machine wash, 100% cotton fabric"
                                multiline
                                rows={1}
                            />
                            <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleRemoveKeyFeature(index)}
                            >
                                <FiTrash2 />
                            </IconButton>
                        </Box>
                    ))}
                    {(!specifications.keyFeatures || specifications.keyFeatures.length === 0) && (
                        <Typography variant="body2" color="text.secondary" fontStyle="italic">
                            No key features added. Click "Add Feature" to highlight important product attributes.
                        </Typography>
                    )}
                </Box>
            </Box>
        </Box>
    );
};
