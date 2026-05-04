import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowForward, FiberManualRecord } from '@mui/icons-material';
import type { MainCategory } from '@/types/category';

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
    const [visible, setVisible] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            // Small delay for animation
            requestAnimationFrame(() => setVisible(true));
        } else {
            setVisible(false);
        }
    }, [isOpen]);

    if (mainCategories.length === 0 || !isOpen) {
        return null;
    }

    const categoriesWithSubs = mainCategories.filter(cat => cat.subcategories && cat.subcategories.length > 0);
    const categoriesWithoutSubs = mainCategories.filter(cat => !cat.subcategories || cat.subcategories.length === 0);

    return (
        <div
            className="fixed left-0 right-0 flex justify-center px-2 sm:px-4 md:px-6"
            style={{ zIndex: 1300, top: anchorEl ? anchorEl.getBoundingClientRect().bottom + 16 : 0 }}
        >
            <div
                ref={dropdownRef}
                onMouseEnter={() => {
                    if (closeTimeoutRef.current) {
                        clearTimeout(closeTimeoutRef.current);
                        closeTimeoutRef.current = null;
                    }
                }}
                onMouseLeave={() => {
                    closeTimeoutRef.current = setTimeout(() => {
                        onClose();
                    }, 200);
                }}
                className={`w-full max-w-[1100px] rounded-xl overflow-hidden bg-white transition-all duration-300 origin-top
                    ${visible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}
                `}
                style={{
                    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0,0,0,0.05)',
                }}
            >
                {/* Header */}
                <div
                    className="px-4 md:px-6 py-3"
                    style={{ background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)' }}
                >
                    <h6 className="text-white font-bold text-[0.85rem] md:text-[0.9rem] tracking-wide">
                        Shop by Category
                    </h6>
                </div>

                {/* Content */}
                <div className="relative">
                    <div className="px-4 sm:px-5 md:px-7 py-4 sm:py-5 md:py-7 flex md:grid md:grid-cols-4 gap-0 md:gap-6 overflow-x-auto md:overflow-visible scrollbar-none" style={{ WebkitOverflowScrolling: 'touch', scrollSnapType: 'x mandatory' }}>
                        {/* Categories with Subcategories */}
                        {categoriesWithSubs.map((mainCat, index) => (
                            <div
                                key={mainCat._id}
                                className="min-w-[200px] sm:min-w-[220px] md:min-w-0 max-w-[200px] sm:max-w-[240px] md:max-w-none flex-shrink-0 md:flex-shrink md:mb-6 mr-4 sm:mr-5 md:mr-0 animate-fadeInUp"
                                style={{ scrollSnapAlign: 'start', animationDelay: `${index * 50}ms` }}
                            >
                                <Link
                                    to={`/products?category=${mainCat._id}`}
                                    onClick={onClose}
                                    className="flex items-center gap-1 text-gray-900 font-extrabold text-[0.8rem] md:text-[0.85rem] uppercase tracking-widest mb-2.5 pb-2 border-b-2 border-gray-100 no-underline transition-all duration-300 relative group hover:text-indigo-600 hover:translate-x-1"
                                >
                                    {mainCat.name}
                                    <ArrowForward style={{ fontSize: '0.75rem', opacity: 0.7 }} />
                                    <span className="absolute bottom-[-2px] left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-300 group-hover:w-full" />
                                </Link>

                                {mainCat.subcategories && mainCat.subcategories.length > 0 && (
                                    <ul className="list-none p-0 m-0">
                                        {mainCat.subcategories.map((subCat) => (
                                            <li key={subCat._id} className="mb-1">
                                                <Link
                                                    to={`/products?category=${subCat._id}`}
                                                    onClick={onClose}
                                                    className="flex items-center gap-2 text-gray-500 text-[0.75rem] md:text-[0.8rem] no-underline py-1 transition-all duration-200 hover:text-indigo-600 hover:pl-1 group/sub"
                                                >
                                                    <FiberManualRecord className="text-gray-300 transition-all duration-200 group-hover/sub:text-indigo-500 group-hover/sub:scale-125" style={{ fontSize: '0.35rem' }} />
                                                    {subCat.name}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}

                        {/* Categories without Subcategories */}
                        {categoriesWithoutSubs.map((cat, index) => (
                            <div
                                key={cat._id}
                                className="min-w-[200px] sm:min-w-[220px] md:min-w-0 max-w-[200px] sm:max-w-[240px] md:max-w-none flex-shrink-0 md:flex-shrink md:mb-6 mr-4 sm:mr-5 md:mr-0 animate-fadeInUp"
                                style={{ scrollSnapAlign: 'start', animationDelay: `${(categoriesWithSubs.length + index) * 50}ms` }}
                            >
                                <Link
                                    to={`/products?category=${cat._id}`}
                                    onClick={onClose}
                                    className="flex items-center gap-1 text-gray-900 font-extrabold text-[0.8rem] md:text-[0.85rem] uppercase tracking-widest mb-2.5 pb-2 border-b-2 border-gray-100 no-underline transition-all duration-300 relative group hover:text-indigo-600 hover:translate-x-1"
                                >
                                    {cat.name}
                                    <ArrowForward style={{ fontSize: '0.75rem', opacity: 0.7 }} />
                                    <span className="absolute bottom-[-2px] left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 transition-all duration-300 group-hover:w-full" />
                                </Link>
                            </div>
                        ))}
                    </div>

                    {/* Mobile fade edge */}
                    <div className="block md:hidden absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-white to-transparent pointer-events-none z-[1]" />
                </div>
            </div>
        </div>
    );
};
