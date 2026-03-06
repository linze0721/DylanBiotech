import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@dylan/ui';

export const LifestyleBanner: React.FC = () => {
    return (
        <section className="relative overflow-hidden bg-slate-900 py-24 md:py-32">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
                        backgroundSize: '40px 40px',
                    }}
                />
            </div>

            {/* Gradient Accent */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[120px]" />

            <div className="max-w-7xl mx-auto px-4 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Text Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                        className="text-center lg:text-left"
                    >
                        <span className="text-xs font-bold tracking-[0.3em] uppercase text-indigo-400 mb-4 block">
                            Our Story
                        </span>
                        <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-6 leading-tight">
                            Fashion That
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                                Defines You
                            </span>
                        </h2>
                        <p className="text-gray-300 text-lg md:text-xl leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
                            We believe style should be effortless. From street-ready fits to
                            everyday essentials, every piece is crafted for comfort, quality, and
                            self-expression.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                            <Button href="/products" variant="primary" size="lg">
                                Shop All Products
                            </Button>
                            <Button href="/products?featured=true" variant="outline" size="lg" className="!text-white !border-white/30 hover:!bg-white hover:!text-black">
                                View Lookbook
                            </Button>
                        </div>
                    </motion.div>

                    {/* Visual Grid */}
                    <motion.div
                        initial={{ opacity: 0, x: 40 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7, delay: 0.2 }}
                        className="grid grid-cols-2 gap-4"
                    >
                        <div className="space-y-4">
                            <div className="rounded-2xl overflow-hidden aspect-[3/4] bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10">
                                <img
                                    src="/lifestyle/look-1.jpg"
                                    alt="Street style look"
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                    onError={(e) => {
                                        const el = e.target as HTMLImageElement;
                                        el.style.display = 'none';
                                    }}
                                />
                            </div>
                            <div className="rounded-2xl overflow-hidden aspect-square bg-gradient-to-br from-amber-500/20 to-orange-500/20 border border-white/10">
                                <img
                                    src="/lifestyle/look-2.jpg"
                                    alt="Casual wear"
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                    onError={(e) => {
                                        const el = e.target as HTMLImageElement;
                                        el.style.display = 'none';
                                    }}
                                />
                            </div>
                        </div>
                        <div className="space-y-4 pt-8">
                            <div className="rounded-2xl overflow-hidden aspect-square bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-white/10">
                                <img
                                    src="/lifestyle/look-3.jpg"
                                    alt="Premium collection"
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                    onError={(e) => {
                                        const el = e.target as HTMLImageElement;
                                        el.style.display = 'none';
                                    }}
                                />
                            </div>
                            <div className="rounded-2xl overflow-hidden aspect-[3/4] bg-gradient-to-br from-rose-500/20 to-pink-500/20 border border-white/10">
                                <img
                                    src="/lifestyle/look-4.jpg"
                                    alt="Activewear style"
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                    onError={(e) => {
                                        const el = e.target as HTMLImageElement;
                                        el.style.display = 'none';
                                    }}
                                />
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
