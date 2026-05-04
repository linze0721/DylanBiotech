import React from 'react';

export const InfoRow: React.FC<{
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
    mono?: boolean;
}> = ({ icon, label, value, mono }) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
        <div className="flex items-center gap-2.5 text-gray-500 text-sm">
            {icon}
            <span>{label}</span>
        </div>
        <span className={`text-sm font-semibold text-gray-900 ${mono ? 'font-mono tracking-wide' : ''}`}>
            {value}
        </span>
    </div>
);
