import React, { useRef, useState, useEffect } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { ProductCard } from '@/modules/products/components/common/ProductCard';
import type { Product } from '@/types/product';

interface ProductCarouselProps {
    products: Product[];
    variant?: 'default' | 'crazy_deal';
    autoPlay?: boolean;
    autoPlayInterval?: number;
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({
    products,
    variant = 'default',
    autoPlay = true,
    autoPlayInterval = 5000
}) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);
    const [isPaused, setIsPaused] = useState(false);

    const checkScrollButtons = () => {
        if (scrollContainerRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    const scroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = scrollContainerRef.current.clientWidth * 0.8;
            const newScrollLeft = direction === 'left'
                ? scrollContainerRef.current.scrollLeft - scrollAmount
                : scrollContainerRef.current.scrollLeft + scrollAmount;

            scrollContainerRef.current.scrollTo({
                left: newScrollLeft,
                behavior: 'smooth'
            });
        }
    };

    useEffect(() => {
        checkScrollButtons();
        const container = scrollContainerRef.current;
        if (container) {
            container.addEventListener('scroll', checkScrollButtons);
            return () => container.removeEventListener('scroll', checkScrollButtons);
        }
    }, [products]);

    useEffect(() => {
        if (autoPlay && !isPaused && canScrollRight) {
            const interval = setInterval(() => {
                scroll('right');
            }, autoPlayInterval);
            return () => clearInterval(interval);
        }
    }, [autoPlay, isPaused, canScrollRight, autoPlayInterval]);

    if (products.length === 0) {
        return (
            <div className="text-center py-16">
                <div className="text-gray-400 text-lg mb-2">No products found</div>
                <p className="text-gray-500 text-sm">Check back later for new arrivals!</p>
            </div>
        );
    }

    return (
        <div
            className="relative group"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Left Arrow */}
            {canScrollLeft && (
                <button
                    onClick={() => scroll('left')}
                    className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                    aria-label="Scroll left"
                >
                    <FiChevronLeft className="text-2xl text-gray-700" />
                </button>
            )}

            {/* Carousel Container */}
            <div
                ref={scrollContainerRef}
                className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
                {products.map((product) => (
                    <div
                        key={product._id}
                        className="flex-shrink-0 w-[280px] sm:w-[300px]"
                    >
                        <ProductCard product={product} variant={variant} />
                    </div>
                ))}
            </div>

            {/* Right Arrow */}
            {canScrollRight && (
                <button
                    onClick={() => scroll('right')}
                    className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                    aria-label="Scroll right"
                >
                    <FiChevronRight className="text-2xl text-gray-700" />
                </button>
            )}
        </div>
    );
};
