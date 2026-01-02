import React, { useState } from 'react';
import {
    Box,
    TextField,
    Chip,
    Stack
} from '@mui/material';
import type { SeoMetadata } from '../../types/product';

interface ProductSEOProps {
    seoData: SeoMetadata;
    handleChange: (field: keyof SeoMetadata, value: string | string[]) => void;
}

export const ProductSEO: React.FC<ProductSEOProps> = ({
    seoData,
    handleChange,
}) => {
    const [keywordInput, setKeywordInput] = useState('');

    const handleKeywordKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const newKeyword = keywordInput.trim();
            if (newKeyword && !seoData.metaKeywords?.includes(newKeyword)) {
                handleChange('metaKeywords', [...(seoData.metaKeywords || []), newKeyword]);
                setKeywordInput('');
            }
        }
    };

    const handleDeleteKeyword = (keywordToDelete: string) => {
        handleChange(
            'metaKeywords',
            (seoData.metaKeywords || []).filter((k) => k !== keywordToDelete)
        );
    };

    return (
        <Stack spacing={3}>
            <TextField
                label="Meta Title"
                value={seoData.metaTitle || ''}
                onChange={(e) => handleChange('metaTitle', e.target.value)}
                fullWidth
                helperText={`${(seoData.metaTitle || '').length}/60 characters recommended`}
            />

            <TextField
                label="Meta Description"
                value={seoData.metaDescription || ''}
                onChange={(e) => handleChange('metaDescription', e.target.value)}
                multiline
                rows={4}
                fullWidth
                helperText={`${(seoData.metaDescription || '').length}/160 characters recommended`}
            />

            <Box>
                <TextField
                    label="Meta Keywords"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    fullWidth
                    placeholder="Type and press Enter to add keywords"
                    helperText="Press Enter or Comma to add tags"
                />
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                    {seoData.metaKeywords?.map((keyword, index) => (
                        <Chip
                            key={index}
                            label={keyword}
                            onDelete={() => handleDeleteKeyword(keyword)}
                        />
                    ))}
                </Box>
            </Box>
        </Stack>
    );
};
