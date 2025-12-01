import React, { useState, useRef, useEffect } from 'react';
import { Button, Box, useTheme } from '@mui/material';
import { Category as CategoryIcon, KeyboardArrowDown } from '@mui/icons-material';
import type { CategoryHierarchy } from '../../types/category';
import { CategoryDropdown } from './CategoryDropdown';

interface CategoryItemProps {
    category: CategoryHierarchy;
}

/**
 * Premium category button with modern design
 * Features: Gradient on hover, smooth animations, icon
 */
export const CategoryItem: React.FC<CategoryItemProps> = ({ category }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const handleMouseEnter = () => {
        // Clear any pending close timeout
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
        // Open immediately
        setIsDropdownOpen(true);
    };

    const handleMouseLeave = () => {
        // Delay closing to prevent flicker
        closeTimeoutRef.current = setTimeout(() => {
            setIsDropdownOpen(false);
        }, 200);
    };

    const handleCloseDropdown = () => {
        setIsDropdownOpen(false);
    };

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (closeTimeoutRef.current) {
                clearTimeout(closeTimeoutRef.current);
            }
        };
    }, []);

    const theme = useTheme();
    // Check if category has main categories
    const hasMainCategories = category.mainCategories && category.mainCategories.length > 0;

    return (
        <Box
            sx={{ position: 'relative' }}
            onMouseEnter={hasMainCategories ? handleMouseEnter : undefined}
            onMouseLeave={hasMainCategories ? handleMouseLeave : undefined}
        >
            <Button
                ref={buttonRef}
                startIcon={<CategoryIcon sx={{ fontSize: '1.1rem' }} />}
                endIcon={hasMainCategories && <KeyboardArrowDown
                    sx={{
                        fontSize: '1.2rem',
                        transition: 'transform 0.3s',
                        transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                />}
                sx={{
                    color: 'white',
                    fontWeight: 600, // Updated font weight
                    fontFamily: theme.typography.fontFamily, // Ensure font consistency
                    fontSize: { xs: '0.85rem', sm: '0.9rem', md: '0.95rem' },
                    textTransform: 'none', // Modern look
                    letterSpacing: '0.02em',
                    px: { xs: 2, sm: 2.5, md: 3 },
                    py: { xs: 1, sm: 1.25 }, // Slightly reduced padding
                    borderRadius: '8px',
                    position: 'relative',
                    overflow: 'hidden',
                    background: isDropdownOpen
                        ? 'rgba(255, 255, 255, 0.15)'
                        : 'transparent',
                    backdropFilter: isDropdownOpen ? 'blur(10px)' : 'none',
                    border: isDropdownOpen ? '1px solid rgba(255,255,255,0.3)' : '1px solid transparent',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                        background: 'rgba(255, 255, 255, 0.2)',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255,255,255,0.3)',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                    },
                    '&:active': {
                        transform: 'translateY(0px)',
                    },
                }}
            >
                {category.name}
            </Button>

            {hasMainCategories && (
                <CategoryDropdown
                    mainCategories={category.mainCategories}
                    isOpen={isDropdownOpen}
                    onClose={handleCloseDropdown}
                    anchorEl={buttonRef.current}
                    closeTimeoutRef={closeTimeoutRef}
                />
            )}
        </Box>
    );
};
