import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    IconButton,
    TextField,
    Chip,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
} from '@mui/material';
import { FiPlus, FiTrash2, FiRefreshCw, FiCheck } from 'react-icons/fi';
import type { ProductVariant } from '../../types/product';

interface GeneratorAttribute {
    name: string;
    values: string[];
    currentValue: string;
}

interface VariantGeneratorProps {
    onGenerate: (variants: ProductVariant[]) => void;
    existingVariantsCount: number;
}

export const VariantGenerator: React.FC<VariantGeneratorProps> = ({ onGenerate, existingVariantsCount }) => {
    const [showGenerator, setShowGenerator] = useState(false);
    const [generatorAttributes, setGeneratorAttributes] = useState<GeneratorAttribute[]>([
        { name: 'Size', values: [], currentValue: '' }
    ]);

    // Mapper State
    const [generationMode, setGenerationMode] = useState<'all' | 'mapper'>('all');
    const [primaryAttribute, setPrimaryAttribute] = useState<string>('');
    const [mappings, setMappings] = useState<Record<string, Record<string, string[]>>>({});

    const PRESETS = [
        { name: 'Clothing Sizes', attribute: 'Size', values: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
        { name: 'Shoe Sizes', attribute: 'Size', values: ['6', '7', '8', '9', '10', '11', '12'] },
        { name: 'Common Colors', attribute: 'Color', values: ['Black', 'White', 'Red', 'Blue', 'Navy', 'Grey'] },
    ];

    const handleApplyPreset = (preset: typeof PRESETS[0]) => {
        const newAttrs = [...generatorAttributes];
        let targetAttrIndex = newAttrs.findIndex(attr => attr.name.toLowerCase() === preset.attribute.toLowerCase());

        if (targetAttrIndex === -1) {
            if (newAttrs.length === 1 && !newAttrs[0].name && newAttrs[0].values.length === 0) {
                targetAttrIndex = 0;
                newAttrs[0].name = preset.attribute;
            } else {
                newAttrs.push({ name: preset.attribute, values: [], currentValue: '' });
                targetAttrIndex = newAttrs.length - 1;
            }
        }

        const targetAttr = newAttrs[targetAttrIndex];
        preset.values.forEach(val => {
            if (!targetAttr.values.includes(val)) {
                targetAttr.values.push(val);
            }
        });

        setGeneratorAttributes(newAttrs);
    };

    useEffect(() => {
        if (generationMode === 'mapper' && primaryAttribute) {
            const primaryAttrObj = generatorAttributes.find(a => a.name === primaryAttribute);
            if (!primaryAttrObj) return;

            setMappings(prev => {
                const newMappings = { ...prev };
                primaryAttrObj.values.forEach(val => {
                    if (!newMappings[val]) {
                        newMappings[val] = {};
                        generatorAttributes.forEach(attr => {
                            if (attr.name !== primaryAttribute && attr.name) {
                                newMappings[val][attr.name] = [...attr.values];
                            }
                        });
                    } else {
                        generatorAttributes.forEach(attr => {
                            if (attr.name !== primaryAttribute && attr.name && !newMappings[val][attr.name]) {
                                newMappings[val][attr.name] = [...attr.values];
                            }
                        });
                    }
                });
                return newMappings;
            });
        }
    }, [generatorAttributes, generationMode, primaryAttribute]);

    const handleMappingChange = (primaryValue: string, targetAttr: string, value: string) => {
        setMappings(prev => {
            const newMappings = { ...prev };
            newMappings[primaryValue] = { ...(newMappings[primaryValue] || {}) };

            const currentValues = newMappings[primaryValue][targetAttr] || [];

            if (currentValues.includes(value)) {
                newMappings[primaryValue][targetAttr] = currentValues.filter(v => v !== value);
            } else {
                newMappings[primaryValue][targetAttr] = [...currentValues, value];
            }
            return newMappings;
        });
    };

    const handleAddGeneratorAttribute = () => {
        setGeneratorAttributes([...generatorAttributes, { name: '', values: [], currentValue: '' }]);
    };

    const handleRemoveGeneratorAttribute = (index: number) => {
        setGeneratorAttributes(generatorAttributes.filter((_, i) => i !== index));
    };

    const handleGeneratorAttributeNameChange = (index: number, name: string) => {
        const newAttrs = [...generatorAttributes];
        newAttrs[index].name = name;
        setGeneratorAttributes(newAttrs);
    };

    const handleGeneratorValueAdd = (index: number) => {
        const attr = generatorAttributes[index];
        if (attr.currentValue.trim()) {
            const newAttrs = [...generatorAttributes];
            if (!newAttrs[index].values.includes(attr.currentValue.trim())) {
                newAttrs[index].values.push(attr.currentValue.trim());
            }
            newAttrs[index].currentValue = '';
            setGeneratorAttributes(newAttrs);
        }
    };

    const handleGeneratorValueRemove = (attrIndex: number, valueIndex: number) => {
        const newAttrs = [...generatorAttributes];
        newAttrs[attrIndex].values = newAttrs[attrIndex].values.filter((_, i) => i !== valueIndex);
        setGeneratorAttributes(newAttrs);
    };

    const handleGeneratorInputChange = (index: number, value: string) => {
        const newAttrs = [...generatorAttributes];
        newAttrs[index].currentValue = value;
        setGeneratorAttributes(newAttrs);
    };

    const handleGeneratorInputKeyDown = (index: number, e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleGeneratorValueAdd(index);
        }
    };

    const generateVariants = () => {
        const validAttributes = generatorAttributes.filter(attr => attr.name.trim() && attr.values.length > 0);

        if (validAttributes.length === 0) return;

        let newVariants: ProductVariant[] = [];

        if (generationMode === 'all') {
            const cartesian = (args: string[][]): string[][] => {
                const result: string[][] = [];
                const max = args.length - 1;
                const helper = (arr: string[], i: number) => {
                    for (let j = 0, l = args[i].length; j < l; j++) {
                        const a = arr.slice(0);
                        a.push(args[i][j]);
                        if (i === max) result.push(a);
                        else helper(a, i + 1);
                    }
                };
                helper([], 0);
                return result;
            };

            const attributeValues = validAttributes.map(attr => attr.values);
            const combinations = cartesian(attributeValues);

            newVariants = combinations.map(combo => {
                const specifications: Record<string, string> = {};
                validAttributes.forEach((attr, index) => {
                    specifications[attr.name] = combo[index];
                });

                const variantName = Object.values(specifications).join(' - ');

                return {
                    name: variantName,
                    sku: '',
                    price: 0,
                    stock: 0,
                    specifications,
                    isActive: true,
                };
            });
        } else {
            if (!primaryAttribute) {
                alert('Please select a primary attribute for mapping.');
                return;
            }

            const primaryAttrObj = validAttributes.find(a => a.name === primaryAttribute);
            if (!primaryAttrObj) return;

            const otherAttributes = validAttributes.filter(a => a.name !== primaryAttribute);

            primaryAttrObj.values.forEach(primaryVal => {
                const currentMapping = mappings[primaryVal];
                if (!currentMapping) return;

                const otherAttrValues = otherAttributes.map(attr => currentMapping[attr.name] || []);

                if (otherAttributes.length > 0 && otherAttrValues.some(vals => vals.length === 0)) {
                    return;
                }

                if (otherAttributes.length === 0) {
                    newVariants.push({
                        name: primaryVal,
                        sku: '',
                        price: 0,
                        stock: 0,
                        specifications: { [primaryAttribute]: primaryVal },
                        isActive: true,
                    });
                } else {
                    const cartesian = (args: string[][]): string[][] => {
                        const result: string[][] = [];
                        const max = args.length - 1;
                        const helper = (arr: string[], i: number) => {
                            for (let j = 0, l = args[i].length; j < l; j++) {
                                const a = arr.slice(0);
                                a.push(args[i][j]);
                                if (i === max) result.push(a);
                                else helper(a, i + 1);
                            }
                        };
                        helper([], 0);
                        return result;
                    };

                    const combinations = cartesian(otherAttrValues);

                    combinations.forEach(combo => {
                        const specifications: Record<string, string> = { [primaryAttribute]: primaryVal };
                        otherAttributes.forEach((attr, index) => {
                            specifications[attr.name] = combo[index];
                        });

                        const variantName = Object.values(specifications).join(' - ');

                        newVariants.push({
                            name: variantName,
                            sku: '',
                            price: 0,
                            stock: 0,
                            specifications,
                            isActive: true,
                        });
                    });
                }
            });
        }

        if (existingVariantsCount > 0) {
            if (window.confirm('This will replace your existing variants. Are you sure?')) {
                onGenerate(newVariants);
                setShowGenerator(false);
            }
        } else {
            onGenerate(newVariants);
            setShowGenerator(false);
        }
    };

    return (
        <Box sx={{ mb: 3, p: 2, bgcolor: 'background.paper', borderRadius: 1, border: '1px dashed', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: showGenerator ? 2 : 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <FiRefreshCw className="text-primary" />
                    <Typography variant="subtitle1" fontWeight="medium" color="primary.main">
                        Variant Generator
                    </Typography>
                </Box>
                <Button
                    size="small"
                    onClick={() => setShowGenerator(!showGenerator)}
                    variant={showGenerator ? "text" : "outlined"}
                >
                    {showGenerator ? 'Hide Generator' : 'Open Generator'}
                </Button>
            </Box>

            {showGenerator && (
                <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        Define attributes (e.g., Size, Color) and their values to automatically generate all possible variant combinations.
                    </Typography>

                    <Box sx={{ mb: 3 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                            Quick Add Presets:
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            {PRESETS.map((preset) => (
                                <Chip
                                    key={preset.name}
                                    label={`+ ${preset.name}`}
                                    onClick={() => handleApplyPreset(preset)}
                                    color="primary"
                                    variant="outlined"
                                    size="small"
                                    clickable
                                />
                            ))}
                        </Box>
                    </Box>

                    {generatorAttributes.map((attr, index) => (
                        <Box key={index} sx={{ mb: 2, p: 2, bgcolor: 'background.default', borderRadius: 1, boxShadow: 1 }}>
                            <Grid container spacing={2} alignItems="flex-start">
                                <Grid size={{ xs: 12, md: 4 }}>
                                    <TextField
                                        label="Attribute Name (e.g. Size)"
                                        value={attr.name}
                                        onChange={(e) => handleGeneratorAttributeNameChange(index, e.target.value)}
                                        fullWidth
                                        size="small"
                                        placeholder="Size"
                                    />
                                </Grid>
                                <Grid size={{ xs: 12, md: 7 }}>
                                    <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                                        <TextField
                                            label="Add Value (Press Enter)"
                                            value={attr.currentValue}
                                            onChange={(e) => handleGeneratorInputChange(index, e.target.value)}
                                            onKeyDown={(e) => handleGeneratorInputKeyDown(index, e)}
                                            fullWidth
                                            size="small"
                                            placeholder="S, M, L..."
                                        />
                                        <Button variant="contained" onClick={() => handleGeneratorValueAdd(index)} sx={{ minWidth: 'auto' }}>
                                            <FiPlus />
                                        </Button>
                                    </Box>
                                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                        {attr.values.map((val, vIndex) => (
                                            <Chip
                                                key={vIndex}
                                                label={val}
                                                onDelete={() => handleGeneratorValueRemove(index, vIndex)}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                            />
                                        ))}
                                    </Box>
                                </Grid>
                                <Grid size={{ xs: 12, md: 1 }}>
                                    <IconButton color="error" onClick={() => handleRemoveGeneratorAttribute(index)} disabled={generatorAttributes.length === 1}>
                                        <FiTrash2 />
                                    </IconButton>
                                </Grid>
                            </Grid>
                        </Box>
                    ))}

                    <Button startIcon={<FiPlus />} onClick={handleAddGeneratorAttribute} sx={{ mb: 2 }}>
                        Add Another Attribute
                    </Button>

                    <Box sx={{ mt: 3, p: 2, bgcolor: 'action.hover', borderRadius: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                            <Typography variant="subtitle2" fontWeight="bold">
                                Generation Mode
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <Button
                                    size="small"
                                    variant={generationMode === 'all' ? 'contained' : 'outlined'}
                                    onClick={() => setGenerationMode('all')}
                                >
                                    All Combinations
                                </Button>
                                <Button
                                    size="small"
                                    variant={generationMode === 'mapper' ? 'contained' : 'outlined'}
                                    onClick={() => setGenerationMode('mapper')}
                                >
                                    Use Variant Mapper
                                </Button>
                            </Box>
                        </Box>

                        {generationMode === 'mapper' && (
                            <Box sx={{ mt: 2 }}>
                                <TextField
                                    select
                                    label="Primary Attribute (e.g. Size)"
                                    value={primaryAttribute}
                                    onChange={(e) => setPrimaryAttribute(e.target.value)}
                                    fullWidth
                                    size="small"
                                    SelectProps={{ native: true }}
                                    sx={{ mb: 2 }}
                                >
                                    <option value="">Select Primary Attribute</option>
                                    {generatorAttributes.filter(a => a.name).map((attr) => (
                                        <option key={attr.name} value={attr.name}>{attr.name}</option>
                                    ))}
                                </TextField>

                                {primaryAttribute && (
                                    <TableContainer component={Paper} variant="outlined">
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow sx={{ bgcolor: 'action.selected' }}>
                                                    <TableCell sx={{ fontWeight: 'bold' }}>{primaryAttribute}</TableCell>
                                                    {generatorAttributes.filter(a => a.name !== primaryAttribute && a.name).map(otherAttr => (
                                                        <TableCell key={otherAttr.name} sx={{ fontWeight: 'bold' }}>{otherAttr.name}</TableCell>
                                                    ))}
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {generatorAttributes.find(a => a.name === primaryAttribute)?.values.map(primaryVal => (
                                                    <TableRow key={primaryVal}>
                                                        <TableCell sx={{ fontWeight: 'medium', color: 'primary.main' }}>
                                                            {primaryVal}
                                                        </TableCell>
                                                        {generatorAttributes.filter(a => a.name !== primaryAttribute && a.name).map(otherAttr => (
                                                            <TableCell key={otherAttr.name}>
                                                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                                                    {otherAttr.values.map(val => {
                                                                        const isSelected = mappings[primaryVal]?.[otherAttr.name]?.includes(val);
                                                                        return (
                                                                            <Chip
                                                                                key={val}
                                                                                label={val}
                                                                                size="small"
                                                                                variant={isSelected ? 'filled' : 'outlined'}
                                                                                color={isSelected ? 'primary' : 'default'}
                                                                                onClick={() => handleMappingChange(primaryVal, otherAttr.name, val)}
                                                                                icon={isSelected ? <FiCheck /> : undefined}
                                                                                clickable
                                                                                sx={{
                                                                                    opacity: isSelected ? 1 : 0.7,
                                                                                    fontWeight: isSelected ? 'bold' : 'normal',
                                                                                    '&:hover': { opacity: 1 }
                                                                                }}
                                                                            />
                                                                        );
                                                                    })}
                                                                    {otherAttr.values.length === 0 && (
                                                                        <Typography variant="caption" color="text.secondary" fontStyle="italic">
                                                                            No values
                                                                        </Typography>
                                                                    )}
                                                                </Box>
                                                            </TableCell>
                                                        ))}
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                )}
                            </Box>
                        )}
                    </Box>

                    <Button
                        variant="contained"
                        color="primary"
                        onClick={generateVariants}
                        fullWidth
                    >
                        Generate Variants
                    </Button>
                </Box>
            )}
        </Box>
    );
};
