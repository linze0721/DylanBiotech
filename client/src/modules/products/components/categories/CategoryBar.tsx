import React, { useEffect, useState } from 'react';
import { CategoryItem } from './CategoryItem';
import { getCategoryHierarchy } from '@/api/categoryAPI';
import type { CategoryHierarchy } from '@/types/category';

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
            <div
                className="flex justify-center items-center py-3"
                style={{ background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)' }}
            >
                <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="py-4 px-4">
                <div className="max-w-[1200px] mx-auto rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            </div>
        );
    }

    if (categories.length === 0) {
        return null;
    }

    return (
        <div
            className={`${sticky ? 'sticky' : 'relative'} z-[1100]`}
            style={{
                top: sticky ? topOffset : 'auto',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #ec4899 100%)',
                backdropFilter: 'blur(20px)',
                boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(255,255,255,0.1)',
                borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
            }}
        >
            {/* Glass overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

            <div className="relative z-[1] max-w-[1536px] mx-auto">
                <div className="flex items-center justify-start md:justify-center gap-2 sm:gap-3 py-1 px-2 sm:px-0 overflow-x-auto overflow-y-hidden scrollbar-none" style={{ WebkitOverflowScrolling: 'touch' }}>
                    {categories.map((category) => (
                        <CategoryItem key={category._id} category={category} />
                    ))}
                </div>
            </div>
        </div>
    );
};
