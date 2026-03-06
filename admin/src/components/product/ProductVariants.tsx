import React, { useState } from 'react';
import {
    Button,
    IconButton,
    TextField,
    Card,
    Collapse,
    Alert,
    Checkbox,
    Chip,
    InputAdornment,
    Switch,
    FormControlLabel,
    Tooltip,
} from '@mui/material';
import {
    FiPlus,
    FiTrash2,
    FiChevronDown,
    FiChevronUp,
    FiImage,
    FiX,
    FiRefreshCw,
    FiLayers,
    FiDollarSign,
    FiTag,
    FiPackage,
    FiHash,
    FiCopy,
} from 'react-icons/fi';
import type { ProductVariant } from '../../types/product';
import type { TagCategory } from '../../services/tagCategoryApi';
import { Button as DylanButton } from '@dylan/ui';
import { VariantGenerator } from './VariantGenerator';
import BulkVariantActions from './BulkVariantActions';

interface ProductVariantsProps {
    hasVariants: boolean;
    setHasVariants: (has: boolean) => void;
    variants: ProductVariant[];
    setVariants: (variants: ProductVariant[]) => void;
    handleAddVariant: () => void;
    handleRemoveVariant: (index: number) => void;
    handleVariantChange: (index: number, field: string | Record<string, any>, value?: any) => void;
    handleVariantSpecificationChange: (index: number, key: string, value: string) => void;
    handleVariantSpecificationKeyChange: (index: number, oldKey: string, newKey: string) => void;
    handleAddSpecification: (index: number) => void;
    handleRemoveSpecification: (index: number, key: string) => void;
    handleGenerateSKU: (index: number) => void;
    handleVariantImageFile: (index: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    variantImageFiles: { [key: number]: File | null };
    variantAdditionalImageFiles: { [variantIndex: number]: (File | null)[] };
    handleAddVariantImage: (variantIndex: number) => void;
    handleRemoveVariantImage: (variantIndex: number, imageIndex: number) => void;
    handleVariantImageUrlChange: (variantIndex: number, imageIndex: number, url: string) => void;
    handleVariantAdditionalImageFile: (variantIndex: number, imageIndex: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    getImagePreview: (file: File | null, url: string) => string | null;
    tagCategories: TagCategory[];
    errors?: string;
}

// Clothing-specific specification presets
const SPEC_PRESETS = [
    { key: 'Color', icon: '🎨', values: ['Black', 'White', 'Navy', 'Grey', 'Red', 'Blue', 'Green'] },
    { key: 'Size', icon: '📏', values: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    { key: 'Material', icon: '🧵', values: ['Cotton', 'Polyester', 'Linen', 'Denim', 'Silk', 'Wool'] },
    { key: 'Pattern', icon: '🔷', values: ['Solid', 'Striped', 'Checked', 'Printed', 'Floral'] },
    { key: 'Sleeve', icon: '👕', values: ['Full Sleeve', 'Half Sleeve', 'Sleeveless', '3/4 Sleeve'] },
    { key: 'Fit', icon: '✂️', values: ['Slim', 'Regular', 'Loose', 'Oversized'] },
];

export const ProductVariants: React.FC<ProductVariantsProps> = ({
    hasVariants,
    variants,
    handleAddVariant,
    handleRemoveVariant,
    handleVariantChange,
    handleVariantSpecificationChange,
    handleVariantSpecificationKeyChange,
    handleAddSpecification,
    handleRemoveSpecification,
    handleGenerateSKU,
    handleVariantImageFile,
    variantImageFiles,
    variantAdditionalImageFiles,
    handleAddVariantImage,
    handleRemoveVariantImage,
    handleVariantAdditionalImageFile,
    getImagePreview,
    setVariants,
    tagCategories,
    errors
}) => {
    const [expandedVariant, setExpandedVariant] = useState<number | null>(0);
    const [selectedVariants, setSelectedVariants] = useState<number[]>([]);

    const toggleExpand = (index: number) => {
        setExpandedVariant(expandedVariant === index ? null : index);
    };

    const handleSelectVariant = (index: number) => {
        setSelectedVariants(prev =>
            prev.includes(index)
                ? prev.filter(i => i !== index)
                : [...prev, index]
        );
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedVariants(variants.map((_, i) => i));
        } else {
            setSelectedVariants([]);
        }
    };

    const handleBulkUpdatePrice = (price: number) => {
        const newVariants = [...variants];
        selectedVariants.forEach(index => {
            newVariants[index] = { ...newVariants[index], price };
        });
        setVariants(newVariants);
    };

    const handleBulkUpdateTag = (tag: string) => {
        const newVariants = [...variants];
        selectedVariants.forEach(index => {
            newVariants[index] = { ...newVariants[index], tag };
        });
        setVariants(newVariants);
    };

    const handleBulkImageUpload = () => {
        alert("Bulk image upload requires backend support. Use individual uploads.");
    };

    const handleGenerateAllSKUs = () => {
        selectedVariants.forEach(index => handleGenerateSKU(index));
    };

    const handleClearSelection = () => {
        setSelectedVariants([]);
    };

    const handleDuplicateVariant = (index: number) => {
        const variantToDuplicate = variants[index];
        const newVariant = {
            ...variantToDuplicate,
            name: `${variantToDuplicate.name} (Copy)`,
            sku: '',
            _id: undefined,
        };
        const newVariants = [...variants, newVariant];
        setVariants(newVariants);
    };

    const handleQuickAddSpec = (variantIndex: number, specKey: string) => {
        if (!(variants[variantIndex].specifications || {})[specKey]) {
            handleVariantSpecificationChange(variantIndex, specKey, '');
        }
    };

    if (!hasVariants) return null;

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                        <FiLayers className="text-primary text-xl" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-text-primary">Product Variants</h3>
                        <p className="text-sm text-text-secondary">{variants.length} variant{variants.length !== 1 ? 's' : ''} configured</p>
                    </div>
                </div>
                <Button
                    variant="contained"
                    startIcon={<FiPlus />}
                    onClick={handleAddVariant}
                    size="small"
                    className="!bg-primary !shadow-sm"
                >
                    Add Variant
                </Button>
            </div>

            {errors && <Alert severity="error">{errors}</Alert>}

            {/* Variant Generator */}
            <VariantGenerator
                onGenerate={(newVariants) => setVariants(newVariants)}
                existingVariantsCount={variants.length}
            />

            {/* Bulk Actions */}
            <BulkVariantActions
                selectedCount={selectedVariants.length}
                totalVariants={variants.length}
                tagCategories={tagCategories}
                onUpdatePrice={handleBulkUpdatePrice}
                onUpdateTag={handleBulkUpdateTag}
                onUploadImage={handleBulkImageUpload}
                onClearSelection={handleClearSelection}
                onGenerateAllSKUs={handleGenerateAllSKUs}
            />

            {/* Select All */}
            {variants.length > 0 && (
                <div className="flex items-center gap-2 px-2">
                    <Checkbox
                        size="small"
                        checked={variants.length > 0 && selectedVariants.length === variants.length}
                        indeterminate={selectedVariants.length > 0 && selectedVariants.length < variants.length}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                    />
                    <span className="text-sm text-text-secondary">Select All ({selectedVariants.length}/{variants.length})</span>
                </div>
            )}

            {/* Variant Cards */}
            <div className="space-y-3">
                {variants.map((variant, index) => (
                    <Card
                        key={index}
                        variant="outlined"
                        className={`overflow-hidden transition-all ${selectedVariants.includes(index) ? 'ring-2 ring-primary' : ''
                            } ${expandedVariant === index ? 'shadow-md' : 'shadow-sm'}`}
                    >
                        {/* Card Header - Compact Summary */}
                        <div
                            className="px-4 py-3 bg-gradient-to-r from-slate-50 to-white flex items-center gap-3 cursor-pointer hover:bg-slate-100/50 transition-colors"
                            onClick={() => toggleExpand(index)}
                        >
                            <Checkbox
                                size="small"
                                checked={selectedVariants.includes(index)}
                                onClick={(e) => e.stopPropagation()}
                                onChange={() => handleSelectVariant(index)}
                            />

                            {/* Mini Image Preview */}
                            <div className="w-12 h-12 rounded-lg border border-slate-200 overflow-hidden bg-slate-100 flex-shrink-0">
                                {(variantImageFiles[index] || variant.image) ? (
                                    <img
                                        src={getImagePreview(variantImageFiles[index], variant.image || '') || ''}
                                        alt={variant.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                                        <FiImage />
                                    </div>
                                )}
                            </div>

                            {/* Variant Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <h4 className="font-semibold text-text-primary truncate">
                                        {variant.name || `Variant ${index + 1}`}
                                    </h4>
                                    <Chip
                                        size="small"
                                        label={variant.isActive ? 'Active' : 'Inactive'}
                                        color={variant.isActive ? 'success' : 'default'}
                                        className="!h-5 !text-xs"
                                    />
                                </div>
                                <div className="flex items-center gap-3 text-xs text-text-secondary mt-1">
                                    <span className="flex items-center gap-1">
                                        <FiHash className="text-slate-400" />
                                        {variant.sku || 'No SKU'}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FiDollarSign className="text-slate-400" />
                                        ₹{variant.price?.toLocaleString() || 0}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <FiPackage className="text-slate-400" />
                                        {variant.stock || 0} in stock
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1">
                                <Tooltip title="Duplicate">
                                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleDuplicateVariant(index); }}>
                                        <FiCopy className="text-slate-500" />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Delete">
                                    <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); handleRemoveVariant(index); }}>
                                        <FiTrash2 />
                                    </IconButton>
                                </Tooltip>
                                <IconButton size="small">
                                    {expandedVariant === index ? <FiChevronUp /> : <FiChevronDown />}
                                </IconButton>
                            </div>
                        </div>

                        {/* Expanded Content */}
                        <Collapse in={expandedVariant === index}>
                            <div className="px-4 py-4 border-t border-slate-100 space-y-5">
                                {/* Row 1: Name, SKU, Active */}
                                <div className="grid grid-cols-12 gap-3">
                                    <div className="col-span-5">
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="Variant Name"
                                            value={variant.name}
                                            onChange={(e) => handleVariantChange(index, 'name', e.target.value)}
                                            placeholder="e.g. Red / XL"
                                        />
                                    </div>
                                    <div className="col-span-4">
                                        <TextField
                                            fullWidth
                                            size="small"
                                            label="SKU"
                                            value={variant.sku}
                                            onChange={(e) => handleVariantChange(index, 'sku', e.target.value.toUpperCase())}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <Tooltip title="Generate SKU">
                                                            <IconButton size="small" onClick={() => handleGenerateSKU(index)}>
                                                                <FiRefreshCw className="text-sm" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </div>
                                    <div className="col-span-3 flex items-center justify-center">
                                        <FormControlLabel
                                            control={
                                                <Switch
                                                    checked={variant.isActive}
                                                    onChange={(e) => handleVariantChange(index, 'isActive', e.target.checked)}
                                                    size="small"
                                                />
                                            }
                                            label={<span className="text-sm">Active</span>}
                                        />
                                    </div>
                                </div>

                                {/* Row 2: Pricing - Compact Layout */}
                                <div className="bg-slate-50 rounded-lg p-3">
                                    <div className="flex items-center gap-2 mb-3">
                                        <FiDollarSign className="text-primary" />
                                        <span className="font-medium text-sm">Pricing</span>
                                    </div>
                                    <div className="grid grid-cols-4 gap-3">
                                        <TextField
                                            size="small"
                                            label="Selling Price"
                                            type="number"
                                            value={variant.price}
                                            onChange={(e) => handleVariantChange(index, 'price', parseFloat(e.target.value) || 0)}
                                            InputProps={{
                                                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                            }}
                                        />
                                        <TextField
                                            size="small"
                                            label="MRP"
                                            type="number"
                                            value={variant.originalPrice || ''}
                                            onChange={(e) => handleVariantChange(index, 'originalPrice', parseFloat(e.target.value) || 0)}
                                            InputProps={{
                                                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                            }}
                                        />
                                        <TextField
                                            size="small"
                                            label="Cost"
                                            type="number"
                                            value={variant.costPrice || ''}
                                            onChange={(e) => handleVariantChange(index, 'costPrice', parseFloat(e.target.value) || 0)}
                                            InputProps={{
                                                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                            }}
                                        />
                                        <TextField
                                            size="small"
                                            label="Stock"
                                            type="number"
                                            value={variant.stock}
                                            onChange={(e) => handleVariantChange(index, 'stock', parseInt(e.target.value) || 0)}
                                            InputProps={{
                                                startAdornment: <InputAdornment position="start"><FiPackage className="text-slate-400" /></InputAdornment>,
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Row 3: Specifications - Chip Style */}
                                <div className="bg-slate-50 rounded-lg p-3">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center gap-2">
                                            <FiTag className="text-primary" />
                                            <span className="font-medium text-sm">Specifications</span>
                                        </div>
                                        <Button size="small" startIcon={<FiPlus />} onClick={() => handleAddSpecification(index)}>
                                            Add Custom
                                        </Button>
                                    </div>

                                    {/* Quick Add Spec Chips */}
                                    <div className="flex flex-wrap gap-2 mb-3">
                                        {SPEC_PRESETS.filter(preset => !(variant.specifications || {})[preset.key]).map(preset => (
                                            <Chip
                                                key={preset.key}
                                                label={`${preset.icon} ${preset.key}`}
                                                size="small"
                                                variant="outlined"
                                                onClick={() => handleQuickAddSpec(index, preset.key)}
                                                className="!cursor-pointer hover:!bg-primary/10 hover:!border-primary"
                                            />
                                        ))}
                                    </div>

                                    {/* Spec Grid */}
                                    <div className="grid grid-cols-2 gap-2">
                                        {Object.entries(variant.specifications || {}).map(([key, value]) => (
                                            <div key={key} className="flex gap-2 items-center bg-white rounded-lg p-2 border border-slate-200">
                                                <TextField
                                                    size="small"
                                                    value={key}
                                                    onChange={(e) => handleVariantSpecificationKeyChange(index, key, e.target.value)}
                                                    className="flex-1"
                                                    variant="standard"
                                                    placeholder="Key"
                                                    InputProps={{ disableUnderline: true, className: '!font-medium' }}
                                                />
                                                <span className="text-slate-300">:</span>
                                                <TextField
                                                    size="small"
                                                    value={value}
                                                    onChange={(e) => handleVariantSpecificationChange(index, key, e.target.value)}
                                                    className="flex-1"
                                                    variant="standard"
                                                    placeholder="Value"
                                                    InputProps={{ disableUnderline: true }}
                                                />
                                                <IconButton size="small" onClick={() => handleRemoveSpecification(index, key)}>
                                                    <FiX className="text-slate-400 text-sm" />
                                                </IconButton>
                                            </div>
                                        ))}
                                    </div>

                                    {Object.keys(variant.specifications || {}).length === 0 && (
                                        <p className="text-sm text-slate-400 text-center py-2">Click a preset above or add custom specs</p>
                                    )}
                                </div>

                                {/* Row 4: Images - Grid Style */}
                                <div className="bg-slate-50 rounded-lg p-3">
                                    <div className="flex items-center gap-2 mb-3">
                                        <FiImage className="text-primary" />
                                        <span className="font-medium text-sm">Images</span>
                                    </div>
                                    <div className="flex gap-3 overflow-x-auto pb-2">
                                        {/* Main Image */}
                                        <div className="flex-shrink-0">
                                            <p className="text-xs text-text-secondary mb-1 text-center">Main</p>
                                            <label
                                                htmlFor={`variant-main-${index}`}
                                                className="block w-20 h-20 rounded-lg border-2 border-dashed border-slate-300 hover:border-primary cursor-pointer overflow-hidden bg-white"
                                            >
                                                {(variantImageFiles[index] || variant.image) ? (
                                                    <img
                                                        src={getImagePreview(variantImageFiles[index], variant.image || '') || ''}
                                                        alt="Main"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 hover:text-primary">
                                                        <FiImage className="text-lg" />
                                                        <span className="text-xs mt-1">Add</span>
                                                    </div>
                                                )}
                                            </label>
                                            <input
                                                type="file"
                                                id={`variant-main-${index}`}
                                                className="hidden"
                                                accept="image/*"
                                                onChange={(e) => handleVariantImageFile(index, e)}
                                            />
                                        </div>

                                        {/* Gallery Images */}
                                        {(variant.images || []).map((img, imgIndex) => {
                                            const file = variantAdditionalImageFiles[index]?.[imgIndex];
                                            const preview = getImagePreview(file, typeof img === 'string' ? img : '');
                                            return (
                                                <div key={imgIndex} className="flex-shrink-0 relative group">
                                                    <p className="text-xs text-text-secondary mb-1 text-center">#{imgIndex + 1}</p>
                                                    <div className="w-20 h-20 rounded-lg border border-slate-200 overflow-hidden bg-white">
                                                        {preview ? (
                                                            <img src={preview} alt={`Gallery ${imgIndex + 1}`} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <label
                                                                htmlFor={`variant-gallery-${index}-${imgIndex}`}
                                                                className="w-full h-full flex flex-col items-center justify-center text-slate-400 hover:text-primary cursor-pointer"
                                                            >
                                                                <FiPlus />
                                                                <input
                                                                    type="file"
                                                                    id={`variant-gallery-${index}-${imgIndex}`}
                                                                    className="hidden"
                                                                    accept="image/*"
                                                                    onChange={(e) => handleVariantAdditionalImageFile(index, imgIndex, e)}
                                                                />
                                                            </label>
                                                        )}
                                                    </div>
                                                    <DylanButton
                                                        variant="ghost"
                                                        onClick={() => handleRemoveVariantImage(index, imgIndex)}
                                                        className="absolute -top-1 -right-1 p-1 bg-red-500 text-white hover:bg-red-600 hover:text-white rounded-full shadow opacity-0 group-hover:opacity-100 transition-opacity min-h-0 h-auto"
                                                    >
                                                        <FiX className="text-xs" />
                                                    </DylanButton>
                                                </div>
                                            );
                                        })}

                                        {/* Add Gallery Slot */}
                                        {(variant.images?.length || 0) < 5 && (
                                            <div className="flex-shrink-0">
                                                <p className="text-xs text-transparent mb-1">Add</p>
                                                <DylanButton
                                                    variant="ghost"
                                                    onClick={() => handleAddVariantImage(index)}
                                                    className="w-20 h-20 rounded-lg border-2 border-dashed border-slate-300 hover:border-primary hover:bg-primary/5 flex-col text-slate-400 hover:text-primary min-h-0"
                                                >
                                                    <FiPlus className="text-lg" />
                                                    <span className="text-xs mt-1 block">Add</span>
                                                </DylanButton>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </Collapse>
                    </Card>
                ))}

                {/* Empty State */}
                {variants.length === 0 && (
                    <div className="text-center py-12 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                        <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-4">
                            <FiLayers className="text-3xl text-primary" />
                        </div>
                        <h3 className="text-lg font-semibold text-text-primary mb-1">No Variants Added</h3>
                        <p className="text-text-secondary mb-4 max-w-md mx-auto">
                            Add variants manually or use the generator above to create combinations automatically
                        </p>
                        <Button variant="contained" startIcon={<FiPlus />} onClick={handleAddVariant}>
                            Add First Variant
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProductVariants;
