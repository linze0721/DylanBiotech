import React, { useState } from 'react';
import {
    Box,
    Typography,
    Paper,
    Tabs,
    Tab,
    Chip,
    TextField,
    Button,
    IconButton,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Tooltip,
} from '@mui/material';
import { FiPlus, FiTrash2, FiDroplet, FiThermometer, FiWind, FiSun } from 'react-icons/fi';

// ===== CLOTHING PRESETS =====

export const SIZE_PRESETS = {
    alphabetic: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
    numeric: ['28', '30', '32', '34', '36', '38', '40', '42'],
    freeSize: ['Free Size', 'One Size'],
};

export const FABRIC_PRESETS = [
    { name: 'Cotton', icon: '🌿', care: 'Machine wash cold' },
    { name: 'Polyester', icon: '✨', care: 'Machine wash warm' },
    { name: 'Linen', icon: '🌾', care: 'Hand wash or dry clean' },
    { name: 'Silk', icon: '🦋', care: 'Dry clean only' },
    { name: 'Wool', icon: '🐑', care: 'Dry clean or hand wash cold' },
    { name: 'Denim', icon: '👖', care: 'Machine wash cold, inside out' },
    { name: 'Rayon', icon: '🌸', care: 'Hand wash or dry clean' },
    { name: 'Nylon', icon: '💨', care: 'Machine wash cold' },
    { name: 'Spandex', icon: '🤸', care: 'Machine wash cold' },
];

export const FIT_TYPES = [
    { value: 'slim', label: 'Slim Fit', description: 'Close to body, tailored look' },
    { value: 'regular', label: 'Regular Fit', description: 'Standard fit, comfortable' },
    { value: 'loose', label: 'Loose Fit', description: 'Relaxed, casual silhouette' },
    { value: 'oversized', label: 'Oversized', description: 'Extra loose, trendy style' },
    { value: 'skinny', label: 'Skinny', description: 'Very close fit, stretchy' },
    { value: 'relaxed', label: 'Relaxed', description: 'Easy fit with room' },
];

export const CARE_INSTRUCTIONS = [
    { icon: <FiDroplet />, label: 'Machine Wash', key: 'wash' },
    { icon: <FiThermometer />, label: 'Tumble Dry', key: 'dry' },
    { icon: <FiWind />, label: 'Iron', key: 'iron' },
    { icon: <FiSun />, label: 'Bleach', key: 'bleach' },
];

export const CARE_PRESETS = {
    wash: ['Machine Wash Cold', 'Machine Wash Warm', 'Hand Wash Only', 'Dry Clean Only', 'Do Not Wash'],
    dry: ['Tumble Dry Low', 'Tumble Dry Medium', 'Line Dry', 'Lay Flat to Dry', 'Do Not Dry'],
    iron: ['Iron Low', 'Iron Medium', 'Iron High', 'Do Not Iron', 'Steam Iron'],
    bleach: ['Non-Chlorine Bleach', 'Do Not Bleach', 'Bleach Allowed'],
};

// ===== NEW AMAZON-STYLE CLOTHING ATTRIBUTES =====

export const SLEEVE_TYPES = [
    'Full Sleeve', 'Half Sleeve', 'Short Sleeve', '3/4 Sleeve',
    'Sleeveless', 'Cap Sleeve', 'Roll-Up Sleeve', 'Raglan Sleeve'
];

export const COLLAR_STYLES = [
    'Regular Collar', 'Mandarin Collar', 'Spread Collar', 'Button-Down Collar',
    'Cuban Collar', 'Camp Collar', 'Band Collar', 'Polo Collar', 'No Collar'
];

export const NECK_STYLES = [
    'Round Neck', 'V-Neck', 'Collared Neck', 'Crew Neck', 'Polo Neck',
    'Henley Neck', 'Scoop Neck', 'Square Neck', 'Boat Neck', 'Turtle Neck'
];

export const LENGTH_TYPES = [
    'Short Length', 'Regular Length', 'Standard Length', 'Long Length',
    'Cropped', 'Hip Length', 'Knee Length', 'Ankle Length'
];

export const PATTERN_TYPES = [
    'Solid', 'Striped', 'Printed', 'Checked', 'Polka Dot',
    'Graphic', 'Floral', 'Abstract', 'Geometric', 'Camouflage', 'Tie Dye'
];

export const DEPARTMENT_OPTIONS = [
    'Men', 'Women', 'Boys', 'Girls', 'Unisex'
];

export const COLOR_SWATCHES = [
    { name: 'Black', hex: '#000000' },
    { name: 'White', hex: '#FFFFFF' },
    { name: 'Navy Blue', hex: '#1F3A5F' },
    { name: 'Sky Blue', hex: '#87CEEB' },
    { name: 'Red', hex: '#E53935' },
    { name: 'Maroon', hex: '#7B1F3A' },
    { name: 'Grey', hex: '#9E9E9E' },
    { name: 'Charcoal', hex: '#36454F' },
    { name: 'Olive', hex: '#6B8E23' },
    { name: 'Khaki', hex: '#C3B091' },
    { name: 'Beige', hex: '#F5F5DC' },
    { name: 'Pink', hex: '#FFC0CB' },
    { name: 'Coral', hex: '#FF7F50' },
    { name: 'Yellow', hex: '#FFD700' },
    { name: 'Green', hex: '#228B22' },
    { name: 'Teal', hex: '#008080' },
    { name: 'Purple', hex: '#800080' },
    { name: 'Brown', hex: '#8B4513' },
];

// ===== SIZE CHART TYPES =====

interface SizeChartRow {
    size: string;
    chest?: string;
    waist?: string;
    hips?: string;
    length?: string;
    shoulder?: string;
    sleeve?: string;
}

interface ClothingSpecsData {
    sizeChart?: SizeChartRow[];
    fabricComposition?: { material: string; percentage: number }[];
    fitType?: string;
    careInstructions?: { wash?: string; dry?: string; iron?: string; bleach?: string };
    modelInfo?: { height?: string; wearingSize?: string };
    // New Amazon-style attributes
    sleeveType?: string;
    collarStyle?: string;
    neckStyle?: string;
    lengthType?: string;
    pattern?: string;
    department?: string;
}

interface ClothingSpecsProps {
    data: ClothingSpecsData;
    onChange: (data: ClothingSpecsData) => void;
}

// ===== MAIN COMPONENT =====

export const ClothingSpecs: React.FC<ClothingSpecsProps> = ({ data, onChange }) => {
    const [activeTab, setActiveTab] = useState(0);

    // Handle size chart changes
    const handleAddSizeRow = () => {
        const newRow: SizeChartRow = { size: '' };
        onChange({
            ...data,
            sizeChart: [...(data.sizeChart || []), newRow],
        });
    };

    const handleRemoveSizeRow = (index: number) => {
        const updated = [...(data.sizeChart || [])];
        updated.splice(index, 1);
        onChange({ ...data, sizeChart: updated });
    };

    const handleSizeRowChange = (index: number, field: keyof SizeChartRow, value: string) => {
        const updated = [...(data.sizeChart || [])];
        updated[index] = { ...updated[index], [field]: value };
        onChange({ ...data, sizeChart: updated });
    };

    const handleQuickAddSizes = (preset: string[]) => {
        const newRows: SizeChartRow[] = preset.map(size => ({ size }));
        onChange({ ...data, sizeChart: newRows });
    };

    // Handle fabric composition
    const handleAddFabric = (material: string) => {
        const existing = data.fabricComposition || [];
        if (existing.find(f => f.material === material)) return;
        onChange({
            ...data,
            fabricComposition: [...existing, { material, percentage: 100 - existing.reduce((sum, f) => sum + f.percentage, 0) }],
        });
    };

    const handleRemoveFabric = (index: number) => {
        const updated = [...(data.fabricComposition || [])];
        updated.splice(index, 1);
        onChange({ ...data, fabricComposition: updated });
    };

    const handleFabricChange = (index: number, percentage: number) => {
        const updated = [...(data.fabricComposition || [])];
        updated[index] = { ...updated[index], percentage };
        onChange({ ...data, fabricComposition: updated });
    };

    // Handle care instructions
    const handleCareChange = (key: string, value: string) => {
        onChange({
            ...data,
            careInstructions: { ...(data.careInstructions || {}), [key]: value },
        });
    };

    return (
        <Paper sx={{ mb: 3 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)} variant="fullWidth">
                    <Tab label="Size Chart" />
                    <Tab label="Fabric & Fit" />
                    <Tab label="Care Instructions" />
                </Tabs>
            </Box>

            {/* Tab 1: Size Chart */}
            {activeTab === 0 && (
                <Box sx={{ p: 3 }}>
                    <Typography variant="subtitle1" fontWeight="medium" sx={{ mb: 2 }}>
                        Size Chart
                    </Typography>

                    {/* Quick Add Presets */}
                    <Box sx={{ mb: 3, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="body2" color="text.secondary" sx={{ width: '100%', mb: 1 }}>
                            Quick Add:
                        </Typography>
                        <Chip
                            label="XS-3XL"
                            onClick={() => handleQuickAddSizes(SIZE_PRESETS.alphabetic)}
                            variant="outlined"
                            size="small"
                        />
                        <Chip
                            label="28-42"
                            onClick={() => handleQuickAddSizes(SIZE_PRESETS.numeric)}
                            variant="outlined"
                            size="small"
                        />
                        <Chip
                            label="Free Size"
                            onClick={() => handleQuickAddSizes(SIZE_PRESETS.freeSize)}
                            variant="outlined"
                            size="small"
                        />
                    </Box>

                    {/* Size Chart Table */}
                    {(data.sizeChart?.length ?? 0) > 0 && (
                        <Box sx={{ overflowX: 'auto', mb: 2 }}>
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left p-2 font-medium">Size</th>
                                        <th className="text-left p-2 font-medium">Chest (in)</th>
                                        <th className="text-left p-2 font-medium">Waist (in)</th>
                                        <th className="text-left p-2 font-medium">Length (in)</th>
                                        <th className="text-left p-2 font-medium">Shoulder (in)</th>
                                        <th className="w-10"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.sizeChart?.map((row, i) => (
                                        <tr key={i} className="border-b hover:bg-slate-50">
                                            <td className="p-1">
                                                <TextField size="small" value={row.size} onChange={e => handleSizeRowChange(i, 'size', e.target.value)} variant="standard" />
                                            </td>
                                            <td className="p-1">
                                                <TextField size="small" value={row.chest || ''} onChange={e => handleSizeRowChange(i, 'chest', e.target.value)} variant="standard" placeholder="-" />
                                            </td>
                                            <td className="p-1">
                                                <TextField size="small" value={row.waist || ''} onChange={e => handleSizeRowChange(i, 'waist', e.target.value)} variant="standard" placeholder="-" />
                                            </td>
                                            <td className="p-1">
                                                <TextField size="small" value={row.length || ''} onChange={e => handleSizeRowChange(i, 'length', e.target.value)} variant="standard" placeholder="-" />
                                            </td>
                                            <td className="p-1">
                                                <TextField size="small" value={row.shoulder || ''} onChange={e => handleSizeRowChange(i, 'shoulder', e.target.value)} variant="standard" placeholder="-" />
                                            </td>
                                            <td className="p-1">
                                                <IconButton size="small" color="error" onClick={() => handleRemoveSizeRow(i)}>
                                                    <FiTrash2 size={14} />
                                                </IconButton>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </Box>
                    )}

                    <Button size="small" startIcon={<FiPlus />} onClick={handleAddSizeRow}>
                        Add Size Row
                    </Button>
                </Box>
            )}

            {/* Tab 2: Fabric & Fit */}
            {activeTab === 1 && (
                <Box sx={{ p: 3 }}>
                    {/* Fabric Composition */}
                    <Typography variant="subtitle1" fontWeight="medium" sx={{ mb: 2 }}>
                        Fabric Composition
                    </Typography>

                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                        {FABRIC_PRESETS.map(f => (
                            <Chip
                                key={f.name}
                                label={`${f.icon} ${f.name}`}
                                onClick={() => handleAddFabric(f.name)}
                                variant={data.fabricComposition?.find(x => x.material === f.name) ? 'filled' : 'outlined'}
                                color={data.fabricComposition?.find(x => x.material === f.name) ? 'primary' : 'default'}
                                size="small"
                            />
                        ))}
                    </Box>

                    {(data.fabricComposition?.length ?? 0) > 0 && (
                        <Box sx={{ mb: 3 }}>
                            {data.fabricComposition?.map((fab, i) => (
                                <Box key={fab.material} sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                                    <Typography sx={{ minWidth: 100 }}>{fab.material}</Typography>
                                    <TextField
                                        type="number"
                                        size="small"
                                        value={fab.percentage}
                                        onChange={e => handleFabricChange(i, parseInt(e.target.value) || 0)}
                                        InputProps={{ endAdornment: '%' }}
                                        sx={{ width: 100 }}
                                    />
                                    <IconButton size="small" color="error" onClick={() => handleRemoveFabric(i)}>
                                        <FiTrash2 size={14} />
                                    </IconButton>
                                </Box>
                            ))}
                            <Typography variant="caption" color={
                                (data.fabricComposition?.reduce((sum, f) => sum + f.percentage, 0) || 0) === 100
                                    ? 'success.main'
                                    : 'error.main'
                            }>
                                Total: {data.fabricComposition?.reduce((sum, f) => sum + f.percentage, 0) || 0}%
                            </Typography>
                        </Box>
                    )}

                    {/* Fit Type */}
                    <Typography variant="subtitle1" fontWeight="medium" sx={{ mb: 2, mt: 3 }}>
                        Fit Type
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {FIT_TYPES.map(fit => (
                            <Tooltip key={fit.value} title={fit.description}>
                                <Chip
                                    label={fit.label}
                                    onClick={() => onChange({ ...data, fitType: fit.value })}
                                    variant={data.fitType === fit.value ? 'filled' : 'outlined'}
                                    color={data.fitType === fit.value ? 'primary' : 'default'}
                                />
                            </Tooltip>
                        ))}
                    </Box>

                    {/* NEW: Clothing Attributes Grid */}
                    <Typography variant="subtitle1" fontWeight="medium" sx={{ mb: 2, mt: 3 }}>
                        Clothing Attributes
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
                        {/* Sleeve Type */}
                        <FormControl fullWidth size="small">
                            <InputLabel>Sleeve Type</InputLabel>
                            <Select
                                label="Sleeve Type"
                                value={data.sleeveType || ''}
                                onChange={(e) => onChange({ ...data, sleeveType: e.target.value as string })}
                            >
                                <MenuItem value="">Select...</MenuItem>
                                {SLEEVE_TYPES.map(opt => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Collar Style */}
                        <FormControl fullWidth size="small">
                            <InputLabel>Collar Style</InputLabel>
                            <Select
                                label="Collar Style"
                                value={data.collarStyle || ''}
                                onChange={(e) => onChange({ ...data, collarStyle: e.target.value as string })}
                            >
                                <MenuItem value="">Select...</MenuItem>
                                {COLLAR_STYLES.map(opt => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Neck Style */}
                        <FormControl fullWidth size="small">
                            <InputLabel>Neck Style</InputLabel>
                            <Select
                                label="Neck Style"
                                value={data.neckStyle || ''}
                                onChange={(e) => onChange({ ...data, neckStyle: e.target.value as string })}
                            >
                                <MenuItem value="">Select...</MenuItem>
                                {NECK_STYLES.map(opt => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Length */}
                        <FormControl fullWidth size="small">
                            <InputLabel>Length</InputLabel>
                            <Select
                                label="Length"
                                value={data.lengthType || ''}
                                onChange={(e) => onChange({ ...data, lengthType: e.target.value as string })}
                            >
                                <MenuItem value="">Select...</MenuItem>
                                {LENGTH_TYPES.map(opt => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Pattern */}
                        <FormControl fullWidth size="small">
                            <InputLabel>Pattern</InputLabel>
                            <Select
                                label="Pattern"
                                value={data.pattern || ''}
                                onChange={(e) => onChange({ ...data, pattern: e.target.value as string })}
                            >
                                <MenuItem value="">Select...</MenuItem>
                                {PATTERN_TYPES.map(opt => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        {/* Department */}
                        <FormControl fullWidth size="small">
                            <InputLabel>Department</InputLabel>
                            <Select
                                label="Department"
                                value={data.department || ''}
                                onChange={(e) => onChange({ ...data, department: e.target.value as string })}
                            >
                                <MenuItem value="">Select...</MenuItem>
                                {DEPARTMENT_OPTIONS.map(opt => (
                                    <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Model Info */}
                    <Typography variant="subtitle1" fontWeight="medium" sx={{ mb: 2, mt: 3 }}>
                        Model Information
                    </Typography>
                    <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                        <TextField
                            fullWidth
                            size="small"
                            label="Model Height"
                            placeholder="e.g., 6 feet (183 cm)"
                            value={data.modelInfo?.height || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...data, modelInfo: { ...data.modelInfo, height: e.target.value } })}
                        />
                        <TextField
                            fullWidth
                            size="small"
                            label="Wearing Size"
                            placeholder="e.g., M"
                            value={data.modelInfo?.wearingSize || ''}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...data, modelInfo: { ...data.modelInfo, wearingSize: e.target.value } })}
                        />
                    </Box>
                </Box>
            )}

            {/* Tab 3: Care Instructions */}
            {activeTab === 2 && (
                <Box sx={{ p: 3 }}>
                    <Typography variant="subtitle1" fontWeight="medium" sx={{ mb: 2 }}>
                        Care Instructions
                    </Typography>

                    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 3 }}>
                        {CARE_INSTRUCTIONS.map(care => (
                            <FormControl key={care.key} fullWidth size="small">
                                <InputLabel>{care.label}</InputLabel>
                                <Select
                                    label={care.label}
                                    value={data.careInstructions?.[care.key as keyof typeof data.careInstructions] || ''}
                                    onChange={(e) => handleCareChange(care.key, e.target.value as string)}
                                    startAdornment={<Box sx={{ mr: 1, color: 'primary.main' }}>{care.icon}</Box>}
                                >
                                    <MenuItem value="">None</MenuItem>
                                    {CARE_PRESETS[care.key as keyof typeof CARE_PRESETS].map(opt => (
                                        <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        ))}
                    </Box>

                    {/* Summary */}
                    {(data.careInstructions?.wash || data.careInstructions?.dry || data.careInstructions?.iron) && (
                        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                            <Typography variant="subtitle2" sx={{ mb: 1 }}>Care Label Preview:</Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                {data.careInstructions?.wash && <Chip size="small" icon={<FiDroplet />} label={data.careInstructions.wash} />}
                                {data.careInstructions?.dry && <Chip size="small" icon={<FiThermometer />} label={data.careInstructions.dry} />}
                                {data.careInstructions?.iron && <Chip size="small" icon={<FiWind />} label={data.careInstructions.iron} />}
                                {data.careInstructions?.bleach && <Chip size="small" icon={<FiSun />} label={data.careInstructions.bleach} />}
                            </Box>
                        </Box>
                    )}
                </Box>
            )}
        </Paper>
    );
};

// ===== COLOR SWATCH PICKER =====

interface ColorSwatchPickerProps {
    value: string;
    onChange: (color: string, hex: string) => void;
}

export const ColorSwatchPicker: React.FC<ColorSwatchPickerProps> = ({ value, onChange }) => {
    const [showCustom, setShowCustom] = useState(false);
    const [customColor, setCustomColor] = useState('');
    const [customHex, setCustomHex] = useState('#000000');

    return (
        <Box>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>Select Color</Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {COLOR_SWATCHES.map(c => (
                    <Tooltip key={c.name} title={c.name}>
                        <Box
                            onClick={() => onChange(c.name, c.hex)}
                            sx={{
                                width: 32,
                                height: 32,
                                borderRadius: 1,
                                bgcolor: c.hex,
                                border: value === c.name ? '3px solid' : '1px solid',
                                borderColor: value === c.name ? 'primary.main' : 'grey.300',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                '&:hover': { transform: 'scale(1.1)' },
                            }}
                        />
                    </Tooltip>
                ))}
                <Box
                    onClick={() => setShowCustom(!showCustom)}
                    sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 1,
                        border: '2px dashed',
                        borderColor: 'grey.400',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        '&:hover': { borderColor: 'primary.main' },
                    }}
                >
                    <FiPlus size={16} />
                </Box>
            </Box>
            {showCustom && (
                <Box sx={{ mt: 2, display: 'flex', gap: 1, alignItems: 'center' }}>
                    <TextField
                        size="small"
                        label="Color Name"
                        value={customColor}
                        onChange={e => setCustomColor(e.target.value)}
                        sx={{ flex: 1 }}
                    />
                    <input
                        type="color"
                        value={customHex}
                        onChange={e => setCustomHex(e.target.value)}
                        style={{ width: 40, height: 40, border: 'none', cursor: 'pointer' }}
                    />
                    <Button
                        size="small"
                        variant="contained"
                        onClick={() => {
                            if (customColor) {
                                onChange(customColor, customHex);
                                setShowCustom(false);
                                setCustomColor('');
                            }
                        }}
                    >
                        Add
                    </Button>
                </Box>
            )}
        </Box>
    );
};

export default ClothingSpecs;
