import React from 'react';

/**
 * Loading skeleton for CategoryBar
 * Displays placeholder UI while category data is being fetched
 */
export const CategorySkeleton: React.FC = () => {
    return (
        <div className="w-full bg-white border-b border-gray-200 py-3 px-4">
            <div className="flex gap-3 overflow-x-auto">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                    <div
                        key={item}
                        className="w-[100px] h-9 rounded bg-gray-200 animate-pulse flex-shrink-0"
                    />
                ))}
            </div>
        </div>
    );
};
