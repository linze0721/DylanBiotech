import React, { useRef, useState, useEffect } from 'react';
import { FiStar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { motion } from 'framer-motion';

interface Testimonial {
    name: string;
    location: string;
    avatar: string;
    rating: number;
    text: string;
    product: string;
}

const testimonials: Testimonial[] = [
    {
        name: 'Arjun Mehta',
        location: 'Mumbai',
        avatar: 'AM',
        rating: 5,
        text: 'The quality of the oversized hoodies is incredible. Fabric is super soft and the fit is exactly what I was looking for. Definitely ordering more!',
        product: 'Oversized Hoodie - Midnight Black',
    },
    {
        name: 'Priya Sharma',
        location: 'Delhi',
        avatar: 'PS',
        rating: 5,
        text: 'Fast delivery and the cargo pants fit like a dream. The attention to detail in stitching and fabric quality really sets this brand apart.',
        product: 'Cargo Pants - Olive Green',
    },
    {
        name: 'Karan Singh',
        location: 'Bangalore',
        avatar: 'KS',
        rating: 4,
        text: 'Been shopping here for 6 months now. Every piece I have bought has held up perfectly after multiple washes. Great value for the price.',
        product: 'Essential Tee Pack',
    },
    {
        name: 'Neha Patel',
        location: 'Hyderabad',
        avatar: 'NP',
        rating: 5,
        text: 'The activewear collection is a game changer. Breathable, stretchy, and looks amazing. My go-to for gym and casual outings.',
        product: 'Performance Track Pants',
    },
    {
        name: 'Rohit Kumar',
        location: 'Pune',
        avatar: 'RK',
        rating: 5,
        text: 'Customer service is top-notch. Had a sizing issue and the exchange was done within 3 days. Absolutely love the new collection!',
        product: 'Streetwear Jacket - Stone Wash',
    },
];

const avatarColors = [
    'from-indigo-500 to-purple-500',
    'from-rose-500 to-pink-500',
    'from-emerald-500 to-teal-500',
    'from-amber-500 to-orange-500',
    'from-cyan-500 to-blue-500',
];

export const TestimonialsSection: React.FC = () => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    const checkScroll = () => {
        if (scrollRef.current) {
            const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
            setCanScrollLeft(scrollLeft > 0);
            setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
        }
    };

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const amount = scrollRef.current.clientWidth * 0.6;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -amount : amount,
                behavior: 'smooth',
            });
        }
    };

    useEffect(() => {
        checkScroll();
        const container = scrollRef.current;
        if (container) {
            container.addEventListener('scroll', checkScroll);
            return () => container.removeEventListener('scroll', checkScroll);
        }
    }, []);

    return (
        <section className="py-16 px-4 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="flex items-end justify-between mb-10">
                    <div>
                        <span className="text-xs font-bold tracking-[0.3em] uppercase text-indigo-600 mb-3 block">
                            Customer Love
                        </span>
                        <h2 className="text-3xl md:text-4xl font-black text-gray-900">
                            What People Are Saying
                        </h2>
                    </div>
                    <div className="hidden md:flex items-center gap-2">
                        <button
                            onClick={() => scroll('left')}
                            disabled={!canScrollLeft}
                            className="p-2.5 rounded-full border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            aria-label="Scroll left"
                        >
                            <FiChevronLeft className="text-lg" />
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            disabled={!canScrollRight}
                            className="p-2.5 rounded-full border border-gray-200 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                            aria-label="Scroll right"
                        >
                            <FiChevronRight className="text-lg" />
                        </button>
                    </div>
                </div>

                <div
                    ref={scrollRef}
                    className="flex gap-5 overflow-x-auto pb-4 custom-scrollbar"
                >
                    {testimonials.map((testimonial, index) => (
                        <motion.div
                            key={testimonial.name}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: index * 0.1 }}
                            className="flex-shrink-0 w-[340px] bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:border-indigo-100 hover:shadow-md transition-all duration-300"
                        >
                            {/* Stars */}
                            <div className="flex gap-1 mb-4">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <FiStar
                                        key={star}
                                        className={`w-4 h-4 ${
                                            star <= testimonial.rating
                                                ? 'fill-amber-400 text-amber-400'
                                                : 'text-gray-300'
                                        }`}
                                    />
                                ))}
                            </div>

                            {/* Text */}
                            <p className="text-gray-700 text-sm leading-relaxed mb-4 line-clamp-4">
                                "{testimonial.text}"
                            </p>

                            {/* Product */}
                            <div className="text-xs text-indigo-600 font-medium mb-4 bg-indigo-50 inline-block px-2.5 py-1 rounded-full">
                                Purchased: {testimonial.product}
                            </div>

                            {/* Author */}
                            <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                                <div
                                    className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarColors[index % avatarColors.length]} flex items-center justify-center text-white text-sm font-bold`}
                                >
                                    {testimonial.avatar}
                                </div>
                                <div>
                                    <div className="font-semibold text-sm text-gray-900">
                                        {testimonial.name}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {testimonial.location}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
