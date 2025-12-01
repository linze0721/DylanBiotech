import React from 'react';
import { Paper, Grow, Popper, Box, Typography, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import { ArrowForward, FiberManualRecord } from '@mui/icons-material';
import type { MainCategory } from '../../types/category';

interface CategoryDropdownProps {
    mainCategories: MainCategory[];
    isOpen: boolean;
    onClose: () => void;
    anchorEl: HTMLElement | null;
    closeTimeoutRef: React.MutableRefObject<NodeJS.Timeout | null>;
}

/**
 * Ultra-premium dropdown with magazine-style layout
 * Features: Clean white design, elegant typography, visual separators
 */
export const CategoryDropdown: React.FC<CategoryDropdownProps> = ({
    mainCategories,
    isOpen,
    onClose,
    anchorEl,
    closeTimeoutRef,
}) => {
    const theme = useTheme();

    if (mainCategories.length === 0) {
        return null;
    }

    // Separate categories with and without subcategories
    const categoriesWithSubs = mainCategories.filter(cat => cat.subcategories && cat.subcategories.length > 0);
    const categoriesWithoutSubs = mainCategories.filter(cat => !cat.subcategories || cat.subcategories.length === 0);

    return (
        <Popper
            open={isOpen}
            anchorEl={anchorEl}
            role={undefined}
            placement="bottom"
            transition
            disablePortal={false}
            sx={{
                zIndex: 1300,
                left: '0 !important',
                right: 0,
                width: '100vw !important',
                transform: 'none !important',
            }}
            modifiers={[
                {
                    name: 'offset',
                    options: {
                        offset: [0, 16],
                    },
                },
                {
                    name: 'preventOverflow',
                    enabled: false,
                },
                {
                    name: 'flip',
                    enabled: false,
                },
            ]}
        >
            {({ TransitionProps }) => (
                <Grow
                    {...TransitionProps}
                    timeout={400}
                    style={{
                        transformOrigin: 'top center',
                    }}
                >
                    <Box
                        sx={{
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            px: { xs: 1, sm: 2, md: 3 },
                        }}
                    >
                        <Paper
                            onMouseEnter={() => {
                                // Keep dropdown open when hovering over it
                                if (closeTimeoutRef.current) {
                                    clearTimeout(closeTimeoutRef.current);
                                    closeTimeoutRef.current = null;
                                }
                            }}
                            onMouseLeave={() => {
                                // Close dropdown when leaving it
                                closeTimeoutRef.current = setTimeout(() => {
                                    onClose();
                                }, 200);
                            }}
                            elevation={0}
                            sx={{
                                width: '100%',
                                maxWidth: { xs: '100%', sm: '90vw', md: '1100px' },
                                borderRadius: 3,
                                overflow: 'hidden',
                                background: '#ffffff',
                                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0,0,0,0.05)',
                                border: 'none',
                            }}
                        >
                            <Box>
                                {/* Header */}
                                <Box
                                    sx={{
                                        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                                        px: { xs: 2.5, md: 3 },
                                        py: 1.5,
                                    }}
                                >
                                    <Typography
                                        variant="h6"
                                        sx={{
                                            color: 'white',
                                            fontWeight: 700,
                                            fontSize: { xs: '0.85rem', md: '0.9rem' },
                                            letterSpacing: '0.02em',
                                        }}
                                    >
                                        Shop by Category
                                    </Typography>
                                </Box>

                                {/* Content - Masonry Layout using CSS Columns */}
                                <Box
                                    sx={{
                                        px: { xs: 2.5, sm: 3, md: 3.5 },
                                        py: { xs: 2.5, sm: 3, md: 3.5 },
                                        columnCount: { xs: 2, sm: 3, md: 4 },
                                        columnGap: { xs: 2.5, sm: 3, md: 3.5 },
                                    }}
                                >
                                    {/* Categories with Subcategories */}
                                    {categoriesWithSubs.map((mainCat, index) => (
                                        <Box
                                            key={mainCat._id}
                                            sx={{
                                                breakInside: 'avoid',
                                                mb: 3,
                                                animation: `fadeInUp 0.4s ease-out ${index * 0.05}s both`,
                                                '@keyframes fadeInUp': {
                                                    from: { opacity: 0, transform: 'translateY(20px)' },
                                                    to: { opacity: 1, transform: 'translateY(0)' },
                                                },
                                            }}
                                        >
                                            <Typography
                                                variant="subtitle2"
                                                component={Link}
                                                to={`/products?category=${mainCat._id}`}
                                                onClick={onClose}
                                                sx={{
                                                    color: '#1e1e1e',
                                                    fontWeight: 800,
                                                    mb: 1.25,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 0.5,
                                                    textDecoration: 'none',
                                                    fontSize: { xs: '0.8rem', md: '0.85rem' },
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.08em',
                                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    position: 'relative',
                                                    pb: 1,
                                                    borderBottom: '2px solid #f0f0f0',
                                                    '&::after': {
                                                        content: '""',
                                                        position: 'absolute',
                                                        bottom: -2,
                                                        left: 0,
                                                        width: 0,
                                                        height: '2px',
                                                        background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                                                        transition: 'width 0.3s ease',
                                                    },
                                                    '&:hover': {
                                                        color: theme.palette.primary.main,
                                                        transform: 'translateX(4px)',
                                                        '&::after': { width: '100%' },
                                                    },
                                                }}
                                            >
                                                {mainCat.name}
                                                <ArrowForward sx={{ fontSize: '0.75rem', opacity: 0.7 }} />
                                            </Typography>

                                            {mainCat.subcategories && mainCat.subcategories.length > 0 && (
                                                <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                                                    {mainCat.subcategories.map((subCat) => (
                                                        <Box key={subCat._id} component="li" sx={{ mb: 0.5 }}>
                                                            <Typography
                                                                variant="body2"
                                                                component={Link}
                                                                to={`/products?category=${subCat._id}`}
                                                                onClick={onClose}
                                                                sx={{
                                                                    color: '#666',
                                                                    textDecoration: 'none',
                                                                    fontSize: { xs: '0.75rem', md: '0.8rem' },
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 0.75,
                                                                    py: 0.5,
                                                                    transition: 'all 0.2s ease',
                                                                    '&:hover': {
                                                                        color: theme.palette.primary.main,
                                                                        pl: 0.5,
                                                                        '& .dot': { color: theme.palette.primary.main, transform: 'scale(1.3)' },
                                                                    },
                                                                }}
                                                            >
                                                                <FiberManualRecord className="dot" sx={{ fontSize: '0.35rem', color: '#ccc', transition: 'all 0.2s ease' }} />
                                                                {subCat.name}
                                                            </Typography>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            )}
                                        </Box>
                                    ))}

                                    {/* Categories without Subcategories - Integrated into flow */}
                                    {categoriesWithoutSubs.map((cat, index) => (
                                        <Box
                                            key={cat._id}
                                            sx={{
                                                breakInside: 'avoid',
                                                mb: 3, // Increased spacing to match main categories
                                                animation: `fadeInUp 0.4s ease-out ${(categoriesWithSubs.length + index) * 0.05}s both`,
                                            }}
                                        >
                                            <Typography
                                                variant="subtitle2"
                                                component={Link}
                                                to={`/products?category=${cat._id}`}
                                                onClick={onClose}
                                                sx={{
                                                    color: '#1e1e1e',
                                                    fontWeight: 800,
                                                    mb: 1.25,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 0.5,
                                                    textDecoration: 'none',
                                                    fontSize: { xs: '0.8rem', md: '0.85rem' },
                                                    textTransform: 'uppercase',
                                                    letterSpacing: '0.08em',
                                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    position: 'relative',
                                                    pb: 1,
                                                    borderBottom: '2px solid #f0f0f0',
                                                    '&::after': {
                                                        content: '""',
                                                        position: 'absolute',
                                                        bottom: -2,
                                                        left: 0,
                                                        width: 0,
                                                        height: '2px',
                                                        background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                                                        transition: 'width 0.3s ease',
                                                    },
                                                    '&:hover': {
                                                        color: theme.palette.primary.main,
                                                        transform: 'translateX(4px)',
                                                        '&::after': {
                                                            width: '100%',
                                                        },
                                                    },
                                                }}
                                            >
                                                {cat.name}
                                                <ArrowForward sx={{ fontSize: '0.75rem', opacity: 0.7 }} />
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        </Paper>
                    </Box>
                </Grow>
            )}
        </Popper>
    );
};
