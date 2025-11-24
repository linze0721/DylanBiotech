import React, { useState, useRef } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { KeyboardArrowDown } from '@mui/icons-material';
import type { CategoryHierarchy } from '../../types/category';
import { CategoryDropdown } from './CategoryDropdown';

interface CategoryItemProps {
    category: CategoryHierarchy;
    onCategoryClick?: (slug: string) => void;
}

/**
 * Individual category item with optional dropdown for subcategories
 * Handles hover/click states and keyboard navigation
 */
export const CategoryItem: React.FC<CategoryItemProps> = ({ category, onCategoryClick }) => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const anchorRef = useRef<HTMLButtonElement>(null);
    const hasSubcategories = category.subcategories && category.subcategories.length > 0;

    const handleMouseEnter = () => {
        if (hasSubcategories) {
            setIsDropdownOpen(true);
        }
    };

    const handleMouseLeave = () => {
        setIsDropdownOpen(false);
    };

    const handleClick = () => {
        if (hasSubcategories) {
            setIsDropdownOpen(!isDropdownOpen);
        } else if (onCategoryClick) {
            onCategoryClick(category.slug);
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            handleClick();
        }
    };

    return (
        <Box
            sx={{
                position: 'relative',
                display: 'inline-block',
            }}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <Button
                ref={anchorRef}
                component={hasSubcategories ? 'button' : Link}
                to={hasSubcategories ? undefined : `/products?category=${category._id}`}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                aria-haspopup={hasSubcategories ? 'true' : 'false'}
                aria-expanded={hasSubcategories ? isDropdownOpen : undefined}
                aria-controls={isDropdownOpen ? 'composition-menu' : undefined}
                disableRipple // Cleaner interaction
                sx={{
                    color: isDropdownOpen ? 'primary.main' : 'text.primary',
                    textTransform: 'uppercase',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    letterSpacing: '0.05em',
                    px: 1.5,
                    py: 1,
                    minWidth: 'auto',
                    borderRadius: 2,
                    whiteSpace: 'nowrap',
                    position: 'relative',
                    '&:hover': {
                        backgroundColor: 'rgba(0,0,0,0.04)',
                        color: 'primary.main',
                    },
                    transition: 'all 0.2s ease',
                }}
            >
                <Typography
                    component="span"
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        fontFamily: 'inherit',
                        fontWeight: 'inherit',
                        fontSize: 'inherit',
                        letterSpacing: 'inherit',
                    }}
                >
                    {category.name}
                    {hasSubcategories && (
                        <KeyboardArrowDown
                            sx={{
                                fontSize: '1.1rem',
                                transform: isDropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                                transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                opacity: 0.6,
                            }}
                        />
                    )}
                </Typography>
            </Button>

            {hasSubcategories && (
                <CategoryDropdown
                    subcategories={category.subcategories}
                    isOpen={isDropdownOpen}
                    onClose={() => setIsDropdownOpen(false)}
                    anchorEl={anchorRef.current}
                />
            )}
        </Box>
    );
};
