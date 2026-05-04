import React, { useState, useRef, useEffect } from 'react';
import { Category as CategoryIcon, KeyboardArrowDown } from '@mui/icons-material';
import type { CategoryHierarchy } from '@/types/category';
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
        if (closeTimeoutRef.current) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }
        setIsDropdownOpen(true);
    };

    const handleMouseLeave = () => {
        closeTimeoutRef.current = setTimeout(() => {
            setIsDropdownOpen(false);
        }, 200);
    };

    const handleCloseDropdown = () => {
        setIsDropdownOpen(false);
    };

    useEffect(() => {
        return () => {
            if (closeTimeoutRef.current) {
                clearTimeout(closeTimeoutRef.current);
            }
        };
    }, []);

    const hasMainCategories = category.mainCategories && category.mainCategories.length > 0;

    return (
        <div
            className="relative"
            onMouseEnter={hasMainCategories ? handleMouseEnter : undefined}
            onMouseLeave={hasMainCategories ? handleMouseLeave : undefined}
        >
            <button
                ref={buttonRef}
                className={`inline-flex items-center gap-1.5 px-3 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-lg text-white font-semibold text-[0.8rem] sm:text-[0.82rem] md:text-[0.85rem] tracking-wide transition-all duration-300 border
                    ${isDropdownOpen
                        ? 'bg-white/15 backdrop-blur-lg border-white/30'
                        : 'bg-transparent border-transparent hover:bg-white/20 hover:backdrop-blur-lg hover:border-white/30 hover:-translate-y-0.5 hover:shadow-md'
                    }
                    active:translate-y-0`}
            >
                <CategoryIcon style={{ fontSize: '1.1rem' }} />
                {category.name}
                {hasMainCategories && (
                    <KeyboardArrowDown
                        style={{ fontSize: '1.2rem' }}
                        className={`transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`}
                    />
                )}
            </button>

            {hasMainCategories && (
                <CategoryDropdown
                    mainCategories={category.mainCategories}
                    isOpen={isDropdownOpen}
                    onClose={handleCloseDropdown}
                    anchorEl={buttonRef.current}
                    closeTimeoutRef={closeTimeoutRef}
                />
            )}
        </div>
    );
};
