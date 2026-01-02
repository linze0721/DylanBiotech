import React from 'react';
import { Box, LinearProgress, Typography, Chip } from '@mui/material';
import { FiCheck, FiAlertCircle } from 'react-icons/fi';

interface FormProgressIndicatorProps {
    /** Object containing form data to evaluate */
    formData: {
        name?: string;
        brand?: string;
        description?: string;
        price?: number;
        mainCategory?: string;
        image?: string;
        stock?: number;
    };
    /** Whether quick mode is active (relaxed requirements) */
    quickMode?: boolean;
    /** Whether product has variants */
    hasVariants?: boolean;
    /** Number of variants if applicable */
    variantsCount?: number;
    /** Current errors object */
    errors?: { [key: string]: string };
}

interface FieldStatus {
    name: string;
    completed: boolean;
    required: boolean;
}

export const FormProgressIndicator: React.FC<FormProgressIndicatorProps> = ({
    formData,
    quickMode = false,
    hasVariants = false,
    variantsCount = 0,
    errors = {},
}) => {
    // Define required fields based on mode
    const getRequiredFields = (): FieldStatus[] => {
        const fields: FieldStatus[] = [
            { name: 'Name', completed: !!formData.name?.trim(), required: true },
            { name: 'Brand', completed: !!formData.brand?.trim(), required: true },
            { name: 'Category', completed: !!formData.mainCategory, required: true },
        ];

        if (!quickMode) {
            fields.push(
                { name: 'Description', completed: !!formData.description?.trim(), required: true },
                { name: 'Image', completed: !!formData.image, required: false },
            );
        }

        if (!hasVariants) {
            fields.push(
                { name: 'Price', completed: (formData.price ?? 0) > 0, required: true },
                { name: 'Stock', completed: (formData.stock ?? 0) >= 0, required: false },
            );
        }

        if (hasVariants) {
            fields.push(
                { name: 'Variants', completed: variantsCount > 0, required: true },
            );
        }

        return fields;
    };

    const fields = getRequiredFields();
    const requiredFields = fields.filter(f => f.required);
    const completedRequired = requiredFields.filter(f => f.completed).length;
    const totalRequired = requiredFields.length;
    const progress = totalRequired > 0 ? (completedRequired / totalRequired) * 100 : 0;
    const hasErrors = Object.keys(errors).length > 0;

    // Don't show if all required fields are complete
    if (progress === 100 && !hasErrors) {
        return (
            <Box className="flex items-center gap-2 px-4 py-2 bg-green-50 rounded-lg border border-green-200">
                <FiCheck className="text-green-600" />
                <Typography variant="body2" className="text-green-700 font-medium">
                    All required fields complete
                </Typography>
            </Box>
        );
    }

    return (
        <Box className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            {/* Progress Bar */}
            <Box className="flex items-center gap-3 mb-2">
                <LinearProgress
                    variant="determinate"
                    value={progress}
                    className="flex-1 !h-2 !rounded-full"
                    sx={{
                        backgroundColor: 'rgb(226 232 240)',
                        '& .MuiLinearProgress-bar': {
                            backgroundColor: progress === 100 ? '#22c55e' : hasErrors ? '#ef4444' : '#6366f1',
                            borderRadius: '9999px',
                        },
                    }}
                />
                <Typography variant="body2" className="font-semibold text-text-primary whitespace-nowrap">
                    {Math.round(progress)}%
                </Typography>
            </Box>

            {/* Field Status Chips */}
            <Box className="flex flex-wrap gap-1.5">
                {fields.filter(f => f.required).map((field) => (
                    <Chip
                        key={field.name}
                        label={field.name}
                        size="small"
                        icon={field.completed ? <FiCheck className="!text-green-600" /> : <FiAlertCircle className="!text-amber-500" />}
                        className={`!text-xs ${field.completed
                                ? '!bg-green-100 !text-green-700'
                                : '!bg-amber-50 !text-amber-700'
                            }`}
                    />
                ))}
            </Box>
        </Box>
    );
};

export default FormProgressIndicator;
