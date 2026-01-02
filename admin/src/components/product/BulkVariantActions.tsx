import {
    Box,
    Button,
    Paper,
    Typography,
    IconButton,
    InputAdornment,
    TextField,
} from '@mui/material';
import { FiUpload, FiTrash2 } from 'react-icons/fi';
import AdminFilterSelect from '../common/AdminFilterSelect';
import { useState } from 'react';

interface BulkVariantActionsProps {
    selectedCount: number;
    totalVariants: number;
    tagCategories: { _id: string; name: string }[];
    onUpdatePrice: (price: number) => void;
    onUpdateTag: (tag: string) => void;
    onUploadImage: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClearSelection: () => void;
    onGenerateAllSKUs: () => void;
}

export default function BulkVariantActions({
    selectedCount,
    totalVariants,
    tagCategories,
    onUpdatePrice,
    onUpdateTag,
    onUploadImage,
    onClearSelection,
    onGenerateAllSKUs,
}: BulkVariantActionsProps) {
    const [price, setPrice] = useState<string>('');
    const [tag, setTag] = useState<string>('');

    return (
        <Paper
            elevation={3}
            sx={{
                p: 2,
                mb: 3,
                bgcolor: selectedCount > 0 ? 'primary.light' : 'background.paper',
                color: selectedCount > 0 ? 'primary.contrastText' : 'text.primary',
                position: 'sticky',
                top: 64, // below navbar
                zIndex: 10,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                {selectedCount > 0 ? (
                    <>
                        <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                            <Typography variant="subtitle2" fontWeight="bold">
                                {selectedCount} Selected
                            </Typography>
                            <IconButton size="small" onClick={onClearSelection} sx={{ ml: 1, color: 'inherit' }}>
                                <FiTrash2 />
                            </IconButton>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexGrow: 1 }}>
                            {/* Price Bulk Update */}
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: 'background.paper', p: 0.5, borderRadius: 1 }}>
                                <TextField
                                    size="small"
                                    placeholder="Price"
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    sx={{ width: 100 }}
                                    slotProps={{
                                        input: {
                                            startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                                        }
                                    }}
                                />
                                <Button
                                    variant="contained"
                                    size="small"
                                    disabled={!price}
                                    onClick={() => {
                                        onUpdatePrice(parseFloat(price));
                                        setPrice('');
                                    }}
                                >
                                    Apply
                                </Button>
                            </Box>

                            {/* Tag Bulk Update */}
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: 'background.paper', p: 0.5, borderRadius: 1 }}>
                                <AdminFilterSelect
                                    label="Tag"
                                    value={tag}
                                    onChange={(val) => setTag(val)}
                                    options={[
                                        { value: 'None', label: 'None' },
                                        ...tagCategories.map(t => ({ value: t.name, label: t.name }))
                                    ]}
                                    minWidth={150}
                                    size="small"
                                />
                                <Button
                                    variant="contained"
                                    size="small"
                                    disabled={!tag}
                                    onClick={() => {
                                        onUpdateTag(tag);
                                        setTag('');
                                    }}
                                >
                                    Apply
                                </Button>
                            </Box>

                            {/* Image Bulk Update */}
                            <Button
                                variant="contained"
                                component="label"
                                startIcon={<FiUpload />}
                                sx={{ bgcolor: 'background.paper', color: 'text.primary', '&:hover': { bgcolor: 'action.hover' } }}
                            >
                                Apply Image
                                <input
                                    type="file"
                                    hidden
                                    accept="image/*"
                                    onChange={onUploadImage}
                                />
                            </Button>
                        </Box>
                    </>
                ) : (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                        <Typography variant="subtitle2" color="text.secondary">
                            Manage your individual variants below.
                        </Typography>
                    </Box>
                )}

                {/* Generate All SKUs Button - Always visible */}
                {totalVariants > 0 && (
                    <Button
                        variant="contained"
                        onClick={onGenerateAllSKUs}
                        disabled={totalVariants === 0}
                        sx={{
                            bgcolor: 'success.main',
                            color: 'white',
                            '&:hover': { bgcolor: 'success.dark' },
                            ml: 'auto'
                        }}
                    >
                        Generate All SKUs
                    </Button>
                )}
            </Box>
        </Paper>
    );
}
