import React, { useMemo } from 'react';
import { Box, Stack, Alert, Button, Typography } from '@mui/material';
import { Refresh } from '@mui/icons-material';
import { useCategoryHierarchy } from '../../hooks/useCategories';
import { CategoryItem } from './CategoryItem';
import { CategorySkeleton } from './CategorySkeleton';

interface CategoryBarProps {
    /**
     * Optional callback when a category is clicked
     */
    onCategoryClick?: (slug: string) => void;
    /**
     * Whether the bar should stick to the top (default: true)
     */
    sticky?: boolean;
    /**
     * Offset from the top when sticky (default: 0)
     * Useful when there's a fixed navbar
     */
    topOffset?: number;
}

/**
 * Main CategoryBar component
 * Fetches and displays categories with subcategory dropdowns
 * Positioned below the navbar with sticky behavior
 */
export const CategoryBar: React.FC<CategoryBarProps> = ({
    onCategoryClick,
    sticky = true,
    topOffset = 0,
}) => {
    const { data: categories, isLoading, isError, refetch } = useCategoryHierarchy();

    // Memoize category items for performance
    const categoryItems = useMemo(() => {
        if (!categories || categories.length === 0) return null;

        return categories.map((category) => (
            <CategoryItem
                key={category._id}
                category={category}
                onCategoryClick={onCategoryClick}
            />
        ));
    }, [categories, onCategoryClick]);

    // Loading state
    if (isLoading) {
        return <CategorySkeleton />;
    }

    // Error state
    if (isError) {
        return (
            <Box
                sx={{
                    width: '100%',
                    backgroundColor: 'background.paper',
                    borderBottom: 1,
                    borderColor: 'divider',
                    py: 2,
                    px: 2,
                }}
            >
                <Alert
                    severity="error"
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            startIcon={<Refresh />}
                            onClick={() => refetch()}
                        >
                            Retry
                        </Button>
                    }
                >
                    Failed to load categories. Please try again.
                </Alert>
            </Box>
        );
    }

    // Empty state
    if (!categories || categories.length === 0) {
        return (
            <Box
                sx={{
                    width: '100%',
                    backgroundColor: 'background.paper',
                    borderBottom: 1,
                    borderColor: 'divider',
                    py: 2,
                    px: 2,
                    textAlign: 'center',
                }}
            >
                <Typography variant="body2" color="text.secondary">
                    No categories available
                </Typography>
            </Box>
        );
    }

    return (
        <Box
            component="nav"
            aria-label="Category navigation"
            sx={{
                width: '100%',
                backgroundColor: sticky ? 'rgba(255, 255, 255, 0.8)' : 'background.paper',
                backdropFilter: sticky ? 'blur(12px)' : 'none',
                borderBottom: '1px solid',
                borderColor: 'rgba(0,0,0,0.05)',
                transition: 'all 0.3s ease',
                ...(sticky && {
                    position: 'sticky',
                    top: topOffset,
                    zIndex: 1100,
                    boxShadow: '0 4px 30px rgba(0, 0, 0, 0.03)',
                }),
            }}
        >
            <Stack
                direction="row"
                spacing={3} // Increased spacing for elegance
                justifyContent="center" // Center the items
                sx={{
                    py: 2, // Increased vertical padding
                    px: 2,
                    overflowX: 'auto',
                    overflowY: 'hidden',
                    // Hide scrollbar but keep functionality
                    '&::-webkit-scrollbar': {
                        height: 0, // Completely hide scrollbar for cleaner look
                        display: 'none'
                    },
                    scrollbarWidth: 'none', // Firefox
                }}
            >
                {categoryItems}
            </Stack>
        </Box>
    );
};
