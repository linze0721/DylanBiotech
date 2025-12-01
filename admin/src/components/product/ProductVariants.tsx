import React from 'react';
import {
    Box,
    Typography,
    Paper,
    Button,
    IconButton,
    TextField,
    FormControlLabel,
    Switch,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Divider,
    Grid,
    Avatar,
} from '@mui/material';
import { FiTrash2, FiChevronDown, FiImage, FiUpload, FiPlus } from 'react-icons/fi';
import type { ProductVariant } from '../../types/product';
import { VariantGenerator } from './VariantGenerator';

interface ProductVariantsProps {
    hasVariants: boolean;
    setHasVariants: (has: boolean) => void;
    variants: ProductVariant[];
    handleAddVariant: () => void;
    handleRemoveVariant: (index: number) => void;
    handleVariantChange: (index: number, field: string, value: any) => void;
    handleVariantAttributeChange: (index: number, key: string, value: string) => void;
    handleAddAttribute: (index: number) => void;
    handleRemoveAttribute: (index: number, key: string) => void;
    handleGenerateSKU: (index: number) => void;
    handleVariantImageFile: (index: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    variantImageFiles: { [key: number]: File | null };
    errors?: string;
    setVariants?: (variants: ProductVariant[]) => void;
}

export const ProductVariants: React.FC<ProductVariantsProps> = ({
    hasVariants,
    setHasVariants,
    variants,
    handleAddVariant,
    handleRemoveVariant,
    handleVariantChange,
    handleVariantAttributeChange,
    handleAddAttribute,
    handleRemoveAttribute,
    handleGenerateSKU,
    handleVariantImageFile,
    variantImageFiles,
    errors,
    setVariants,
}) => {

    const getVariantImagePreview = (index: number, variant: ProductVariant) => {
        const file = variantImageFiles[index];
        if (file) {
            return URL.createObjectURL(file);
        }
        if (variant.image) {
            return variant.image;
        }
        return null;
    };

    const handleGenerateVariants = (newVariants: ProductVariant[]) => {
        if (setVariants) {
            // Ask confirmation if replacing existing variants?
            if (variants.length > 0) {
                if (window.confirm('This will replace your existing variants. Are you sure?')) {
                    setVariants(newVariants);
                }
            } else {
                setVariants(newVariants);
            }
        }
    };

    return (
        <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight="bold">
                    Product Variants
                </Typography>
                <FormControlLabel
                    control={
                        <Switch
                            checked={hasVariants}
                            onChange={(e) => setHasVariants(e.target.checked)}
                            color="primary"
                        />
                    }
                    label="This product has variants"
                />
            </Box>

            {hasVariants && (
                <Box>
                    {setVariants && (
                        <VariantGenerator
                            onGenerate={handleGenerateVariants}
                            existingVariantsCount={variants.length}
                        />
                    )}

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Manage your individual variants below.
                    </Typography>

                    {variants.map((variant, index) => (
                        <Accordion key={index} defaultExpanded sx={{ mb: 2, border: '1px solid', borderColor: 'divider' }}>
                            <AccordionSummary expandIcon={<FiChevronDown />}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                                    <Typography fontWeight="medium">
                                        #{index + 1} {variant.name || '(New Variant)'}
                                    </Typography>
                                    {variant.sku && (
                                        <Typography variant="caption" sx={{ bgcolor: 'grey.100', px: 1, py: 0.5, borderRadius: 1 }}>
                                            SKU: {variant.sku}
                                        </Typography>
                                    )}
                                    <Box sx={{ flexGrow: 1 }} />
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleRemoveVariant(index);
                                        }}
                                    >
                                        <FiTrash2 />
                                    </IconButton>
                                </Box>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Grid container spacing={3}>
                                    <Grid size={{ xs: 12, md: 2 }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                                            <Avatar
                                                src={getVariantImagePreview(index, variant) || undefined}
                                                variant="rounded"
                                                sx={{ width: 80, height: 80, bgcolor: 'grey.100' }}
                                            >
                                                <FiImage size={32} className="text-slate-400" />
                                            </Avatar>
                                            <Button
                                                component="label"
                                                size="small"
                                                startIcon={<FiUpload />}
                                                sx={{ fontSize: '0.75rem' }}
                                            >
                                                Upload
                                                <input
                                                    type="file"
                                                    hidden
                                                    accept="image/*"
                                                    onChange={(e) => handleVariantImageFile(index, e)}
                                                />
                                            </Button>
                                        </Box>
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 5 }}>
                                        <Grid container spacing={2}>
                                            <Grid size={{ xs: 12 }}>
                                                <TextField
                                                    label="Variant Name"
                                                    value={variant.name}
                                                    onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                                                    fullWidth
                                                    required
                                                    error={!!variant.errors?.name}
                                                    helperText={variant.errors?.name}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <Box sx={{ display: 'flex', gap: 1 }}>
                                                    <TextField
                                                        label="SKU"
                                                        value={variant.sku}
                                                        onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
                                                        fullWidth
                                                        required
                                                        error={!!variant.errors?.sku}
                                                        helperText={variant.errors?.sku}
                                                    />
                                                    <Button variant="outlined" onClick={() => handleGenerateSKU(index)}>
                                                        Generate
                                                    </Button>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 5 }}>
                                        <Grid container spacing={2}>
                                            <Grid size={{ xs: 6 }}>
                                                <TextField
                                                    label="Price"
                                                    type="number"
                                                    value={variant.price}
                                                    onChange={(e) => handleVariantChange(index, 'price', parseFloat(e.target.value))}
                                                    fullWidth
                                                    required
                                                    error={!!variant.errors?.price}
                                                    helperText={variant.errors?.price}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 6 }}>
                                                <TextField
                                                    label="Stock"
                                                    type="number"
                                                    value={variant.stock}
                                                    onChange={(e) => handleVariantChange(index, 'stock', parseFloat(e.target.value))}
                                                    fullWidth
                                                    required
                                                    error={!!variant.errors?.stock}
                                                    helperText={variant.errors?.stock}
                                                />
                                            </Grid>
                                            <Grid size={{ xs: 12 }}>
                                                <FormControlLabel
                                                    control={
                                                        <Switch
                                                            checked={variant.isActive}
                                                            onChange={(e) => handleVariantChange(index, 'isActive', e.target.checked)}
                                                        />
                                                    }
                                                    label="Active Variant"
                                                />
                                            </Grid>
                                        </Grid>
                                    </Grid>

                                    <Grid size={{ xs: 12 }}>
                                        <Divider sx={{ my: 1 }} />
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                            <Typography variant="subtitle2">Attributes</Typography>
                                            <Button size="small" startIcon={<FiPlus />} onClick={() => handleAddAttribute(index)}>
                                                Add Attribute
                                            </Button>
                                        </Box>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                                            {Object.entries(variant.attributes).map(([key, value]) => (
                                                <Box key={key} sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: 'action.hover', p: 1, borderRadius: 1 }}>
                                                    <Typography variant="body2" fontWeight="bold">{key}:</Typography>
                                                    <TextField
                                                        variant="standard"
                                                        placeholder="Value"
                                                        value={value}
                                                        onChange={(e) => handleVariantAttributeChange(index, key, e.target.value)}
                                                        InputProps={{ disableUnderline: true }}
                                                        sx={{ width: 100 }}
                                                    />
                                                    <IconButton size="small" onClick={() => handleRemoveAttribute(index, key)}>
                                                        <FiTrash2 size={14} />
                                                    </IconButton>
                                                </Box>
                                            ))}
                                            {Object.keys(variant.attributes).length === 0 && (
                                                <Typography variant="body2" color="text.secondary" fontStyle="italic">
                                                    No attributes added. Click "Add Attribute" to define properties like Size or Color.
                                                </Typography>
                                            )}
                                        </Box>
                                    </Grid>
                                </Grid>
                            </AccordionDetails>
                        </Accordion>
                    ))}

                    <Button
                        variant="outlined"
                        startIcon={<FiPlus />}
                        onClick={handleAddVariant}
                        fullWidth
                        sx={{ mt: 2, py: 1.5, borderStyle: 'dashed' }}
                    >
                        Add Another Variant
                    </Button>

                    {errors && (
                        <Typography color="error" variant="body2" sx={{ mt: 2 }}>
                            {errors}
                        </Typography>
                    )}
                </Box>
            )}
        </Paper>
    );
};
