import React from 'react';
import { motion } from 'framer-motion';
import { FiInstagram } from 'react-icons/fi';

const feedImages = [
    { src: '/instagram/ig-1.jpg', alt: 'Street style outfit' },
    { src: '/instagram/ig-2.jpg', alt: 'Casual look' },
    { src: '/instagram/ig-3.jpg', alt: 'Summer collection' },
    { src: '/instagram/ig-4.jpg', alt: 'Activewear style' },
    { src: '/instagram/ig-5.jpg', alt: 'Premium essentials' },
    { src: '/instagram/ig-6.jpg', alt: 'Urban fashion' },
];

export const InstagramFeed: React.FC = () => {
    return (
        <section className="py-16 px-4 bg-gray-50">
            <div className="max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-10"
                >
                    <div className="inline-flex items-center gap-2 mb-3">
                        <FiInstagram className="text-xl text-pink-600" />
                        <span className="text-sm font-bold tracking-wide text-gray-500 uppercase">
                            @roguethread
                        </span>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-3">
                        Styled by You
                    </h2>
                    <p className="text-gray-500 max-w-md mx-auto">
                        Tag us in your looks for a chance to be featured
                    </p>
                </motion.div>

                <div className="grid grid-cols-3 md:grid-cols-6 gap-2 md:gap-3">
                    {feedImages.map((image, index) => (
                        <motion.a
                            key={index}
                            href="https://instagram.com/roguethread"
                            target="_blank"
                            rel="noopener noreferrer"
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.4, delay: index * 0.08 }}
                            className="group relative aspect-square rounded-xl overflow-hidden bg-gray-200"
                        >
                            <img
                                src={image.src}
                                alt={image.alt}
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                loading="lazy"
                                onError={(e) => {
                                    const el = e.target as HTMLImageElement;
                                    el.style.display = 'none';
                                }}
                            />
                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center">
                                <FiInstagram className="text-white text-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 drop-shadow-lg" />
                            </div>
                        </motion.a>
                    ))}
                </div>
            </div>
        </section>
    );
};
