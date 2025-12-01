import React from 'react';
import {
    Box,
    Typography,
    Paper,
    Button,
    IconButton,
    TextField,
    FormHelperText,
} from '@mui/material';
import { FiUpload, FiTrash2, FiPlus } from 'react-icons/fi';

interface ProductMediaProps {
    formData: {
        image: string;
        images: string[];
    };
    mainImageFile: File | null;
    additionalImageFiles: (File | null)[];
    handleMainImageFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleAdditionalImageFile: (index: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    handleAddImage: () => void;
    handleRemoveImage: (index: number) => void;
    handleImageUrlChange: (index: number, url: string) => void;
    handleMainImageUrlChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    getImagePreview: (file: File | null, url: string) => string | null;
    errors: {
        image?: string;
        [key: string]: string | undefined;
    };
}

export const ProductMedia: React.FC<ProductMediaProps> = ({
    formData,
    mainImageFile,
    additionalImageFiles,
    handleMainImageFile,
    handleAdditionalImageFile,
    handleAddImage,
    handleRemoveImage,
    handleImageUrlChange,
    handleMainImageUrlChange,
    getImagePreview,
    errors,
}) => {
    return (
        <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
                Media
            </Typography>

            {/* Main Image */}
            <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'medium' }}>
                    Main Image
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <Box
                        sx={{
                            width: 150,
                            height: 150,
                            border: '2px dashed',
                            borderColor: errors.image ? 'error.main' : 'divider',
                            borderRadius: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            position: 'relative',
                            bgcolor: 'background.default',
                        }}
                    >
                        {getImagePreview(mainImageFile, formData.image) ? (
                            <img
                                src={getImagePreview(mainImageFile, formData.image) as string}
                                alt="Main preview"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                        ) : (
                            <FiUpload size={24} color="gray" />
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleMainImageFile}
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                opacity: 0,
                                cursor: 'pointer',
                            }}
                        />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 200 }}>
                        <TextField
                            label="Image URL"
                            name="image"
                            value={formData.image}
                            onChange={handleMainImageUrlChange}
                            fullWidth
                            error={!!errors.image}
                            helperText={errors.image || "Upload an image or enter a URL"}
                            disabled={!!mainImageFile}
                        />
                        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                            Click the box to upload a file, or enter a direct image URL.
                        </Typography>
                    </Box>
                </Box>
            </Box>

            {/* Additional Images */}
            <Box>
                <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'medium' }}>
                    Gallery Images
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {formData.images.map((url, index) => (
                        <Box key={index} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                            <Box
                                sx={{
                                    width: 80,
                                    height: 80,
                                    border: '1px dashed',
                                    borderColor: errors[`images.${index}`] ? 'error.main' : 'divider',
                                    borderRadius: 1,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    overflow: 'hidden',
                                    position: 'relative',
                                    bgcolor: 'background.default',
                                    flexShrink: 0,
                                }}
                            >
                                {getImagePreview(additionalImageFiles[index], url) ? (
                                    <img
                                        src={getImagePreview(additionalImageFiles[index], url) as string}
                                        alt={`Preview ${index + 1}`}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                ) : (
                                    <FiUpload size={20} color="gray" />
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleAdditionalImageFile(index, e)}
                                    style={{
                                        position: 'absolute',
                                        top: 0,
                                        left: 0,
                                        width: '100%',
                                        height: '100%',
                                        opacity: 0,
                                        cursor: 'pointer',
                                    }}
                                />
                            </Box>
                            <TextField
                                label={`Image ${index + 1} URL`}
                                value={url}
                                onChange={(e) => handleImageUrlChange(index, e.target.value)}
                                fullWidth
                                error={!!errors[`images.${index}`]}
                                helperText={errors[`images.${index}`]}
                                disabled={!!additionalImageFiles[index]}
                            />
                            <IconButton color="error" onClick={() => handleRemoveImage(index)} sx={{ mt: 1 }}>
                                <FiTrash2 />
                            </IconButton>
                        </Box>
                    ))}

                    <Button
                        startIcon={<FiPlus />}
                        onClick={handleAddImage}
                        variant="outlined"
                        sx={{ alignSelf: 'flex-start' }}
                        disabled={formData.images.length >= 10}
                    >
                        Add Image
                    </Button>
                    {errors.images && <FormHelperText error>{errors.images}</FormHelperText>}
                </Box>
            </Box>
        </Paper>
    );
};
