import React from 'react';
import { motion } from 'framer-motion';
import { FiTruck, FiShield, FiRefreshCw, FiHeadphones, FiHeart, FiStar } from 'react-icons/fi';

interface ValueItem {
    icon: React.ReactNode;
    title: string;
    description: string;
    stat: string;
    statLabel: string;
}

const values: ValueItem[] = [
    {
        icon: <FiTruck className="w-6 h-6" />,
        title: 'Fast Delivery',
        description: 'Free shipping across India on orders above ₹999',
        stat: '2-5',
        statLabel: 'Day Delivery',
    },
    {
        icon: <FiShield className="w-6 h-6" />,
        title: 'Secure Payments',
        description: 'Razorpay powered with 100% payment protection',
        stat: '100%',
        statLabel: 'Secure',
    },
    {
        icon: <FiRefreshCw className="w-6 h-6" />,
        title: 'Easy Returns',
        description: '30-day hassle-free returns and exchanges',
        stat: '30',
        statLabel: 'Day Returns',
    },
    {
        icon: <FiHeadphones className="w-6 h-6" />,
        title: 'Dedicated Support',
        description: 'Our team is here to help you 7 days a week',
        stat: '24/7',
        statLabel: 'Support',
    },
    {
        icon: <FiHeart className="w-6 h-6" />,
        title: 'Premium Quality',
        description: 'Handpicked fabrics and rigorous quality checks',
        stat: '50K+',
        statLabel: 'Happy Customers',
    },
    {
        icon: <FiStar className="w-6 h-6" />,
        title: 'Authentic Products',
        description: 'Every product is verified and brand original',
        stat: '4.8',
        statLabel: 'Avg Rating',
    },
];

const containerVariants = {
    hidden: {},
    visible: {
        transition: { staggerChildren: 0.1 },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export const BrandValues: React.FC = () => {
    return (
        <section className="py-16 px-4 bg-gradient-to-b from-gray-50 to-white">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <span className="text-xs font-bold tracking-[0.3em] uppercase text-indigo-600 mb-3 block">
                        Why Choose Us
                    </span>
                    <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4">
                        The RogueThread Promise
                    </h2>
                    <p className="text-gray-500 max-w-xl mx-auto">
                        Every order comes with our commitment to quality, speed, and satisfaction
                    </p>
                </div>

                <motion.div
                    className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-50px' }}
                >
                    {values.map((value) => (
                        <motion.div
                            key={value.title}
                            variants={itemVariants}
                            className="group bg-white rounded-2xl p-5 text-center border border-gray-100 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-50 transition-all duration-300"
                        >
                            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3 group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                                {value.icon}
                            </div>
                            <div className="text-2xl font-black text-gray-900 mb-0.5">
                                {value.stat}
                            </div>
                            <div className="text-xs text-indigo-600 font-semibold mb-2">
                                {value.statLabel}
                            </div>
                            <h3 className="font-bold text-sm text-gray-900 mb-1">
                                {value.title}
                            </h3>
                            <p className="text-xs text-gray-500 leading-relaxed">
                                {value.description}
                            </p>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </section>
    );
};
