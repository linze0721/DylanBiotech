import React from 'react';
import { FiTruck, FiPercent, FiRefreshCw, FiAward } from 'react-icons/fi';

const promoItems = [
    { icon: <FiTruck />, text: 'Free Shipping on Orders Above ₹999' },
    { icon: <FiPercent />, text: 'Use Code ROGUE20 for 20% Off' },
    { icon: <FiRefreshCw />, text: '30-Day Easy Returns & Exchange' },
    { icon: <FiAward />, text: '100% Authentic Products Guaranteed' },
];

export const PromoStrip: React.FC = () => {
    return (
        <div className="bg-slate-900 text-white overflow-hidden py-2.5 relative">
            <div className="animate-marquee flex whitespace-nowrap">
                {[...promoItems, ...promoItems, ...promoItems].map((item, index) => (
                    <div
                        key={index}
                        className="inline-flex items-center gap-2 mx-8 text-sm font-medium tracking-wide"
                    >
                        <span className="text-amber-400">{item.icon}</span>
                        <span>{item.text}</span>
                        <span className="text-gray-500 mx-4">•</span>
                    </div>
                ))}
            </div>
        </div>
    );
};
