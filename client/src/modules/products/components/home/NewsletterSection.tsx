import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FiMail, FiCheck, FiArrowRight } from 'react-icons/fi';

export const NewsletterSection: React.FC = () => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email) {
            setSubmitted(true);
            setEmail('');
            setTimeout(() => setSubmitted(false), 4000);
        }
    };

    return (
        <section className="relative overflow-hidden py-20 px-4">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800" />
            <div className="absolute inset-0 opacity-10">
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage:
                            'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                        backgroundSize: '32px 32px',
                    }}
                />
            </div>

            {/* Glow effects */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-[100px]" />
            <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-indigo-400/20 rounded-full blur-[100px]" />

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="max-w-2xl mx-auto text-center relative z-10"
            >
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-1.5 rounded-full text-white/80 text-sm font-medium mb-6 border border-white/10">
                    <FiMail className="text-amber-300" />
                    <span>Stay in the loop</span>
                </div>

                <h2 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
                    Get 15% Off Your
                    <br />
                    First Order
                </h2>
                <p className="text-indigo-200 text-lg mb-8 max-w-md mx-auto">
                    Subscribe for exclusive drops, early access to sales, and style
                    inspiration delivered to your inbox.
                </p>

                {submitted ? (
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="inline-flex items-center gap-2 bg-emerald-500 text-white px-8 py-4 rounded-full font-bold text-lg"
                    >
                        <FiCheck className="text-xl" />
                        <span>You're in! Check your inbox.</span>
                    </motion.div>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email address"
                            required
                            className="flex-1 px-5 py-3.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-transparent text-sm"
                        />
                        <button
                            type="submit"
                            className="px-7 py-3.5 bg-white text-indigo-700 rounded-full font-bold text-sm hover:bg-gray-100 transition-colors inline-flex items-center justify-center gap-2 shadow-lg"
                        >
                            Subscribe
                            <FiArrowRight />
                        </button>
                    </form>
                )}

                <p className="text-indigo-300/60 text-xs mt-4">
                    No spam, ever. Unsubscribe anytime.
                </p>
            </motion.div>
        </section>
    );
};
