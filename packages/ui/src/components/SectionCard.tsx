import React from 'react';

export const SectionCard: React.FC<{
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
    className?: string;
    delay?: number;
}> = ({ title, icon, children, className = '', delay = 0 }) => (
    <div
        className={`bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden ${className}`}
        style={{
            animation: `fadeSlideUp 0.5s ease-out ${delay}s both`,
        }}
    >
        <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-50 bg-gradient-to-r from-gray-50/80 to-transparent">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 flex-shrink-0">
                {icon}
            </div>
            <h2 className="text-base font-bold text-gray-900">{title}</h2>
        </div>
        <div className="px-6 py-5">
            {children}
        </div>
    </div>
);
