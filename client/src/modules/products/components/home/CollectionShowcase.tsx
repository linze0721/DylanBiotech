import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowRight } from 'react-icons/fi';

// Workaround for framer-motion v12 type issues
const MotionDiv = motion.div as any;

interface Collection {
    title: string;
    subtitle: string;
    image: string;
    link: string;
    span: 'large' | 'small';
}

const collections: Collection[] = [
    {
        title: 'Streetwear Edit',
        subtitle: 'Oversized fits & bold graphics',
        image: '/collections/streetwear.jpg',
        link: '/products?tagCategory=Streetwear',
        span: 'large',
    },
    {
        title: 'Summer Essentials',
        subtitle: 'Light & breathable fabrics',
        image: '/collections/summer.jpg',
        link: '/products?tagCategory=Essentials',
        span: 'small',
    },
    {
        title: 'Activewear',
        subtitle: 'Performance meets style',
        image: '/collections/activewear.jpg',
        link: '/products?tagCategory=Activewear',
        span: 'small',
    },
    {
        title: 'Premium Picks',
        subtitle: 'Curated luxury selections',
        image: '/collections/premium.jpg',
        link: '/products?featured=true',
        span: 'large',
    },
];

const containerVariants = {
    hidden: {},
    visible: {
        transition: { staggerChildren: 0.15 },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export const CollectionShowcase: React.FC = () => {
    return (
        <section className="py-16 px-4 bg-white">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <span className="text-xs font-bold tracking-[0.3em] uppercase text-indigo-600 mb-3 block">
                        Curated For You
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
                        Shop The Look
                    </h2>
                    <p className="text-gray-500 text-lg max-w-xl mx-auto">
                        Explore our handpicked collections designed for every mood and moment
                    </p>
                </div>

                <MotionDiv
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-[280px] md:auto-rows-[320px]"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-50px' }}
                >
                    {collections.map((collection) => (
                        <MotionDiv
                            key={collection.title}
                            variants={itemVariants}
                            className={`${collection.span === 'large' ? 'lg:col-span-2 lg:row-span-2' : ''
                                }`}
                        >
                            <Link
                                to={collection.link}
                                className="group relative block w-full h-full rounded-2xl overflow-hidden"
                            >
                                {/* Background Image */}
                                <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300">
                                    <img
                                        src={collection.image}
                                        alt={collection.title}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                                        loading="lazy"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                        }}
                                    />
                                </div>

                                {/* Overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent group-hover:from-black/80 transition-all duration-500" />

                                {/* Content */}
                                <div className="absolute inset-0 flex flex-col justify-end p-6">
                                    <span className="text-white/70 text-sm font-medium mb-1">
                                        {collection.subtitle}
                                    </span>
                                    <h3 className="text-white text-2xl md:text-3xl font-bold mb-3">
                                        {collection.title}
                                    </h3>
                                    <div className="flex items-center gap-2 text-white font-semibold text-sm group-hover:gap-3 transition-all duration-300">
                                        <span>Explore Collection</span>
                                        <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                                    </div>
                                </div>
                            </Link>
                        </MotionDiv>
                    ))}
                </MotionDiv>
            </div>
        </section>
    );
};
