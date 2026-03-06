import React from "react";
import { Link } from "react-router-dom";
import { SearchBar } from '@/modules/core/components/SearchBar';
import { Button } from '@dylan/ui';
import {
    Menu as MenuIcon,
    ShoppingCart,
    FavoriteBorder,
    Favorite,
} from "@mui/icons-material";

interface DesktopNavProps {
    user: { name: string; addresses?: Array<{ isDefault?: boolean; city?: string; zipCode?: string }> } | null;
    cartCount: number;
    wishlistCount: number;
    navItems: { name: string; path: string }[];
    isActive: (path: string) => boolean;
    onSearch: (query: string) => void;
    onOpenDrawer: () => void;
}

export const DesktopNav: React.FC<DesktopNavProps> = ({
    user,
    cartCount,
    wishlistCount,
    navItems,
    isActive,
    onSearch,
    onOpenDrawer,
}) => (
    <div className="hidden md:flex items-center gap-3">
        {/* SearchBar — Desktop */}
        <SearchBar
            onSearch={onSearch}
            placeholder="Search products, categories..."
            className="w-80"
        />

        {navItems.map((item) => (
            <Link
                key={item.path}
                to={item.path}
                className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 
                    hover:scale-105 active:scale-95 relative overflow-hidden group ${isActive(item.path)
                        ? "text-indigo-600 bg-indigo-50 shadow-sm"
                        : "text-slate-600 hover:text-indigo-600 hover:bg-indigo-50"
                    }`}
            >
                {item.name}
                {!isActive(item.path) && (
                    <span
                        className="absolute inset-0 w-full h-full bg-indigo-50 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                    ></span>
                )}
            </Link>
        ))}

        {user ? (
            <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200 dark:border-gray-700">
                {/* Cart Icon */}
                <Link
                    to="/cart"
                    className="relative p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                        transition-all duration-300 hover:scale-110 active:scale-95 group"
                >
                    <ShoppingCart />
                    {cartCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md animate-pulse">
                            {cartCount > 99 ? '99+' : cartCount}
                        </span>
                    )}
                    <span
                        className="absolute inset-0 w-full h-full rounded-xl bg-purple-500/10 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    ></span>
                </Link>

                {/* Wishlist Icon */}
                <Link
                    to="/wishlist"
                    className="relative p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                        transition-all duration-300 hover:scale-110 active:scale-95 group"
                >
                    {wishlistCount > 0 ? <Favorite className="text-pink-500" /> : <FavoriteBorder />}
                    {wishlistCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md">
                            {wishlistCount > 99 ? '99+' : wishlistCount}
                        </span>
                    )}
                    <span
                        className="absolute inset-0 w-full h-full rounded-xl bg-purple-500/10 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    ></span>
                </Link>

                <span
                    className="text-sm font-medium text-indigo-700 hidden lg:inline px-2
                    animate-pulse"
                >
                    Hi, {user?.name?.split(" ")[0]}
                </span>

                <button
                    onClick={onOpenDrawer}
                    className="p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                        transition-all duration-300 hover:scale-110 active:scale-95 relative group"
                >
                    <MenuIcon />
                    <span
                        className="absolute inset-0 w-full h-full rounded-xl bg-purple-500/10 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    ></span>
                </button>
            </div>
        ) : (
            <div className="flex items-center gap-3 ml-4">
                <Button href="/login" variant="primary" size="md">
                    Login
                </Button>
            </div>
        )}
    </div>
);
