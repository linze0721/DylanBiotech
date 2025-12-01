import React, { useEffect, useState } from 'react';
import { Box, Container, CircularProgress, Alert, useTheme } from '@mui/material';
import { CategoryItem } from './CategoryItem';
import { getCategoryHierarchy } from '../../api/categoryAPI';
import type { CategoryHierarchy } from '../../types/category';

/**
 * Premium sticky category bar with gradient background
 * Features: Glassmorphism, blur effect, shadow, modern design
 */
interface CategoryBarProps {
    sticky?: boolean;
    topOffset?: number;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({ sticky = true, topOffset = 64 }) => {
    const [categories, setCategories] = useState<CategoryHierarchy[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                setLoading(true);
                const data = await getCategoryHierarchy();
                setCategories(data);
                setError(null);
            } catch (err) {
                setError('Failed to load categories');
                console.error('Error loading categories:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    if (loading) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    py: 3,
                    background: (theme) => `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                }}
            >
                <CircularProgress size={24} sx={{ color: 'white' }} />
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ py: 2, px: 2 }}>
                <Alert severity="error" sx={{ maxWidth: 1200, mx: 'auto' }}>
                    {error}
                </Alert>
            </Box>
        );
    }

    const theme = useTheme();

    if (categories.length === 0) {
        return null;
    }

    return (
        <Box
            sx={{
                position: sticky ? 'sticky' : 'relative',
                top: sticky ? topOffset : 'auto',
                zIndex: 1100,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 50%, ${theme.palette.secondary.main} 100%)`,
                backdropFilter: 'blur(20px)',
                boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255,255,255,0.1)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)',
                    pointerEvents: 'none',
                },
            }}
        >
            <Container
                maxWidth="xl"
                sx={{
                    position: 'relative',
                    zIndex: 1,
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: { xs: 'flex-start', md: 'center' },
                        gap: { xs: 1.5, sm: 2 },
                        py: 1, // Reduced from 1.5
                        px: { xs: 1, sm: 0 },
                        overflowX: 'auto',
                        overflowY: 'hidden',
                        scrollbarWidth: 'none',
                        '&::-webkit-scrollbar': {
                            display: 'none',
                        },
                        WebkitOverflowScrolling: 'touch',
                        // Fade effect on edges for mobile
                        position: 'relative',
                        '&::after': {
                            content: '""',
                            position: 'absolute',
                            right: 0,
                            top: 0,
                            bottom: 0,
                            width: { xs: '40px', md: '0px' },
                            background: 'linear-gradient(270deg, rgba(102, 126, 234, 1) 0%, rgba(102, 126, 234, 0) 100%)',
                            pointerEvents: 'none',
                            display: { xs: 'block', md: 'none' },
                        },
                    }}
                >
                    {categories.map((category) => (
                        <CategoryItem key={category._id} category={category} />
                    ))}
                </Box>
            </Container>
        </Box>
    );
};
