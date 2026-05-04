import React, { useEffect, useState } from "react";
import {
    Person,
    ShoppingCart,
    Favorite,
    Settings,
    Logout as LogoutIcon,
    Close as CloseIcon,
    ChevronRight,
} from "@mui/icons-material";
import { useLocation } from "react-router-dom";

interface ProfileDrawerProps {
    user: { name: string; email: string | null } | null;
    open: boolean;
    onClose: () => void;
    onTabClick: (path: string) => void;
    onLogout: () => void;
}

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
    user,
    open,
    onClose,
    onTabClick,
    onLogout,
}) => {
    const location = useLocation();
    const [isVisible, setIsVisible] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (open) {
            setIsAnimating(true);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => setIsVisible(true));
            });
        } else {
            setIsVisible(false);
            const timer = setTimeout(() => setIsAnimating(false), 400);
            return () => clearTimeout(timer);
        }
    }, [open]);

    const userItems = user
        ? [
            { name: "Profile", path: "/profile?tab=profile", icon: <Person /> },
            { name: "My Orders", path: "/profile?tab=orders", icon: <ShoppingCart /> },
            { name: "Wishlist", path: "/profile?tab=wishlist", icon: <Favorite /> },
            { name: "Settings", path: "/profile?tab=settings", icon: <Settings /> },
        ]
        : [];

    if (!isAnimating && !open) return null;

    return (
        <div className="fixed inset-0 z-[1200]">
            {/* Backdrop */}
            <div
                className={`absolute inset-0 bg-black/40 transition-opacity duration-400 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
                onClick={onClose}
            />

            {/* Drawer Panel */}
            <div
                className={`absolute top-0 right-0 bottom-0 w-[85%] sm:w-[340px] max-w-[400px] bg-white border-l border-gray-200 shadow-[-10px_0_40px_rgba(0,0,0,0.1)] transition-transform duration-400 ease-in-out ${isVisible ? 'translate-x-0' : 'translate-x-full'}`}
            >
                {user && (
                    <div className="w-full h-full relative flex flex-col">
                        {/* Close button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 p-2 rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200 hover:text-red-500 hover:rotate-90 transition-all duration-300 z-10"
                        >
                            <CloseIcon />
                        </button>

                        {/* Profile Header */}
                        <div
                            className={`p-8 pb-6 bg-gray-50 border-b border-gray-200 transition-opacity duration-600 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
                        >
                            <div className="flex items-center gap-3 mb-3">
                                <img
                                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=8b5cf6&color=ffffff&bold=true`}
                                    alt={user.name}
                                    className="w-20 h-20 rounded-full border-[3px] border-indigo-600 shadow-md hover:scale-105 transition-transform duration-300"
                                />
                                <div className="flex-1">
                                    <h5 className="text-xl font-bold text-gray-900 leading-tight mb-1">
                                        {user.name}
                                    </h5>
                                </div>
                            </div>
                            <div className="text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg text-sm border border-indigo-200">
                                {user.email}
                            </div>
                        </div>

                        {/* Navigation Items */}
                        <div className="flex-1 overflow-y-auto py-4">
                            <span className="block px-6 py-2 text-gray-500 font-semibold uppercase tracking-widest text-[0.7rem]">
                                Account
                            </span>
                            <div className="px-4 pt-2 space-y-2">
                                {userItems.map((item, index) => {
                                    const isCurrentPath =
                                        location.pathname + location.search === item.path;
                                    return (
                                        <button
                                            key={item.path}
                                            onClick={() => onTabClick(item.path)}
                                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200
                                                ${isCurrentPath
                                                    ? 'bg-indigo-50 text-indigo-600 border border-indigo-200'
                                                    : 'text-gray-700 border border-transparent hover:bg-gray-50 hover:text-indigo-600 hover:translate-x-1'
                                                }`}
                                            style={{
                                                transitionDelay: isVisible ? `${index * 100}ms` : '0ms',
                                                transform: isVisible ? 'translateX(0)' : 'translateX(40px)',
                                                opacity: isVisible ? 1 : 0,
                                            }}
                                        >
                                            <span className={`${isCurrentPath ? 'text-indigo-600' : 'text-gray-500'}`}>
                                                {item.icon}
                                            </span>
                                            <span className={`flex-1 text-[0.95rem] ${isCurrentPath ? 'font-bold' : 'font-medium'}`}>
                                                {item.name}
                                            </span>
                                            <ChevronRight
                                                style={{ fontSize: '1.2rem', opacity: isCurrentPath ? 1 : 0.5 }}
                                                className="transition-all duration-300"
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Logout Button */}
                        <div className="border-t border-gray-200 bg-gray-50 p-4">
                            <button
                                onClick={onLogout}
                                className="w-full flex items-center gap-3 px-6 py-4 rounded-xl bg-red-50 text-red-500 border border-red-200 transition-all duration-200 hover:bg-red-100 hover:-translate-y-0.5 hover:shadow-md"
                                style={{
                                    transitionDelay: isVisible ? '600ms' : '0ms',
                                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                                    opacity: isVisible ? 1 : 0,
                                }}
                            >
                                <LogoutIcon style={{ fontSize: '1.4rem' }} />
                                <span className="flex-1 text-[0.95rem] font-bold text-left">Logout</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
