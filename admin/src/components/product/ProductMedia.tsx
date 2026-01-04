import {
    Box,
    Typography,
    Button,
    IconButton,
    TextField,
    FormHelperText,
} from '@mui/material';
import { FiUpload, FiTrash2, FiPlus, FiMove } from 'react-icons/fi';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent
} from '@dnd-kit/core';
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface ProductMediaProps {
    formData: {
        image: string;
        images: string[];
    };
    mainImageFile: File | null;
    additionalImageFiles: (File | null)[];
    handleMainImageFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleAdditionalImageFile: (index: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    handleMultipleAdditionalImageFiles?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleAddImage: () => void;
    handleRemoveImage: (index: number) => void;
    handleImageUrlChange: (index: number, url: string) => void;
    handleMainImageUrlChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    getImagePreview: (file: File | null, url: string) => string | null;
    errors: {
        image?: string;
        [key: string]: string | undefined;
    };
    handleMoveImage?: (fromIndex: number, toIndex: number) => void;
    quickMode?: boolean;
}

interface SortableImageProps {
    id: string;
    index: number;
    url: string;
    file: File | null;
    error?: string;
    getImagePreview: (file: File | null, url: string) => string | null;
    handleAdditionalImageFile: (index: number, e: React.ChangeEvent<HTMLInputElement>) => void;
    handleImageUrlChange: (index: number, url: string) => void;
    handleRemoveImage: (index: number) => void;
}

const SortableImage: React.FC<SortableImageProps> = ({
    id,
    index,
    url,
    file,
    error,
    getImagePreview,
    handleAdditionalImageFile,
    handleImageUrlChange,
    handleRemoveImage
}) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <Box ref={setNodeRef} style={style} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', bgcolor: 'background.paper', p: 1, borderRadius: 1 }}>
            <Box {...attributes} {...listeners} sx={{ mt: 4, cursor: 'grab', color: 'text.secondary', display: 'flex', alignItems: 'center' }}>
                <FiMove size={20} />
            </Box>
            <Box
                sx={{
                    width: 80,
                    height: 80,
                    border: '1px dashed',
                    borderColor: error ? 'error.main' : 'divider',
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
                {getImagePreview(file, url) ? (
                    <img
                        src={getImagePreview(file, url) as string}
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
                        zIndex: 10,
                    }}
                />
            </Box>
            <TextField
                label={`Image ${index + 1} URL`}
                value={url}
                onChange={(e) => handleImageUrlChange(index, e.target.value)}
                fullWidth
                error={!!error}
                helperText={error}
                disabled={!!file}
            />
            <IconButton color="error" onClick={() => handleRemoveImage(index)} sx={{ mt: 1 }}>
                <FiTrash2 />
            </IconButton>
        </Box>
    );
};

export const ProductMedia: React.FC<ProductMediaProps> = ({
    formData,
    mainImageFile,
    additionalImageFiles,
    handleMainImageFile,
    handleAdditionalImageFile,
    handleMultipleAdditionalImageFiles,
    handleAddImage,
    handleRemoveImage,
    handleImageUrlChange,
    handleMainImageUrlChange,
    getImagePreview,
    errors,
    handleMoveImage,
    quickMode = false,
}) => {
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = parseInt(active.id.toString().split('-')[1]);
            const newIndex = parseInt(over.id.toString().split('-')[1]);

            if (handleMoveImage) {
                handleMoveImage(oldIndex, newIndex);
            }
        }
    };

    return (
        <Box>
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

            {/* Additional Images - Hidden in Quick Mode */}
            {!quickMode && (
                <Box>
                    <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 'medium' }}>
                        Gallery Images
                    </Typography>
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={formData.images.map((_, index) => `image-${index}`)}
                            strategy={verticalListSortingStrategy}
                        >
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {formData.images.map((url, index) => (
                                    <SortableImage
                                        key={`image-${index}`}
                                        id={`image-${index}`}
                                        index={index}
                                        url={url}
                                        file={additionalImageFiles[index]}
                                        error={errors[`images.${index}`]}
                                        getImagePreview={getImagePreview}
                                        handleAdditionalImageFile={handleAdditionalImageFile}
                                        handleImageUrlChange={handleImageUrlChange}
                                        handleRemoveImage={handleRemoveImage}
                                    />
                                ))}
                            </Box>
                        </SortableContext>
                    </DndContext>

                    <Box sx={{ display: 'flex', gap: 2, mt: 2, flexWrap: 'wrap' }}>
                        <Button
                            startIcon={<FiPlus />}
                            onClick={handleAddImage}
                            variant="outlined"
                            disabled={formData.images.length >= 10}
                        >
                            Add Image
                        </Button>

                        {/* Upload Multiple Button */}
                        {handleMultipleAdditionalImageFiles && (
                            <Button
                                startIcon={<FiUpload />}
                                variant="contained"
                                component="label"
                                disabled={formData.images.length >= 10}
                                sx={{ bgcolor: 'primary.main' }}
                            >
                                Upload Multiple (Ctrl+Click)
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleMultipleAdditionalImageFiles}
                                    style={{ display: 'none' }}
                                />
                            </Button>
                        )}
                    </Box>
                    {errors.images && <FormHelperText error>{errors.images}</FormHelperText>}
                </Box>
            )}
        </Box>
    );
};
