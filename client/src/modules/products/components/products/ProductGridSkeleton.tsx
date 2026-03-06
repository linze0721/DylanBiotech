import React from 'react';

interface ProductGridSkeletonProps {
    count: number;
}

export const ProductGridSkeleton: React.FC<ProductGridSkeletonProps> = ({ count }) => (
    <>
        {Array.from({ length: count }).map((_, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg overflow-hidden animate-pulse">
                <div className="aspect-square bg-gray-200" />
                <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-1/3" />
                    <div className="h-5 bg-gray-200 rounded w-full" />
                    <div className="h-5 bg-gray-200 rounded w-4/5" />
                    <div className="h-8 bg-gray-200 rounded w-1/2 mt-4" />
                </div>
            </div>
        ))}
    </>
);
