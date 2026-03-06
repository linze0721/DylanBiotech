import React from "react";
import { Link } from "react-router-dom";
import { Menu as MenuIcon } from "@mui/icons-material";
import { SearchBar } from '@/modules/core/components/SearchBar';

interface MobileNavProps {
    user: { name: string } | null;
    onSearch: (query: string) => void;
    onOpenDrawer: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({
    user,
    onSearch,
    onOpenDrawer,
}) => (
    <div className="md:hidden flex items-center gap-2">
        {/* Compact SearchBar — Mobile */}
        <SearchBar
            onSearch={onSearch}
            placeholder="Search..."
            className="w-32"
        />
        {user ? (
            <button
                onClick={onOpenDrawer}
                className="p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                    transition-all duration-300 hover:scale-110 active:scale-95 relative group"
            >
                <MenuIcon />
                <span
                    className="absolute inset-0 w-full h-full bg-purple-500/10 
                    opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                ></span>
            </button>
        ) : (
            <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 
                    hover:text-indigo-600 hover:bg-indigo-50 
                    transition-all duration-300 hover:scale-105 active:scale-95 relative group"
            >
                Login
                <span
                    className="absolute inset-0 w-full h-full bg-purple-500/10 
                    opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                ></span>
            </Link>
        )}
    </div>
);
