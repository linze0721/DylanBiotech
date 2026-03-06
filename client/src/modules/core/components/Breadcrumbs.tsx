// src/components/common/Breadcrumbs.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { FiChevronRight, FiHome } from 'react-icons/fi';

export interface BreadcrumbItem {
    label: string;
    href?: string;  // If no href, it's the current page (last item)
    icon?: React.ReactNode;
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[];
    showHome?: boolean;  // Whether to show home icon at start
    className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({
    items,
    showHome = true,
    className = ''
}) => {
    // Build full items list with optional home
    const allItems: BreadcrumbItem[] = showHome
        ? [{ label: 'Home', href: '/', icon: <FiHome className="text-base" /> }, ...items]
        : items;

    return (
        <nav className={`flex items-center gap-2 text-sm ${className}`} aria-label="Breadcrumb">
            {allItems.map((item, index) => {
                const isLast = index === allItems.length - 1;

                return (
                    <React.Fragment key={index}>
                        {index > 0 && (
                            <FiChevronRight className="text-gray-400 flex-shrink-0" />
                        )}

                        {isLast || !item.href ? (
                            // Current page (no link)
                            <span className="flex items-center gap-1.5 text-gray-900 font-medium truncate">
                                {item.icon}
                                <span>{item.label}</span>
                            </span>
                        ) : (
                            // Clickable link
                            <Link
                                to={item.href}
                                className="flex items-center gap-1.5 text-gray-500 hover:text-indigo-600 transition-colors truncate"
                            >
                                {item.icon}
                                <span>{item.label}</span>
                            </Link>
                        )}
                    </React.Fragment>
                );
            })}
        </nav>
    );
};

export default Breadcrumbs;
