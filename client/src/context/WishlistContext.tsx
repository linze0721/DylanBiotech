import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { WishlistContextType, WishlistItem, WishlistState } from '../types/wishlist';
import type { Product } from '../types/product';

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const WISHLIST_STORAGE_KEY = 'dylan-biotech-wishlist';

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<WishlistState>({
        items: [],
        itemCount: 0,
    });

    // Load wishlist from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(WISHLIST_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored) as WishlistItem[];
                setState({ items: parsed, itemCount: parsed.length });
            }
        } catch (error) {
            console.error('Failed to load wishlist from localStorage:', error);
        }
    }, []);

    // Save wishlist to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(state.items));
        } catch (error) {
            console.error('Failed to save wishlist to localStorage:', error);
        }
    }, [state.items]);

    // Add item to wishlist
    const addToWishlist = useCallback((product: Product) => {
        setState((prevState) => {
            const exists = prevState.items.some((item) => item.product._id === product._id);
            if (exists) return prevState;

            const newItem: WishlistItem = {
                product,
                addedAt: new Date().toISOString(),
            };
            const newItems = [...prevState.items, newItem];
            return { items: newItems, itemCount: newItems.length };
        });
    }, []);

    // Remove item from wishlist
    const removeFromWishlist = useCallback((productId: string) => {
        setState((prevState) => {
            const newItems = prevState.items.filter((item) => item.product._id !== productId);
            return { items: newItems, itemCount: newItems.length };
        });
    }, []);

    // Toggle item in wishlist
    const toggleWishlist = useCallback(
        (product: Product) => {
            setState((prevState) => {
                const exists = prevState.items.some((item) => item.product._id === product._id);
                if (exists) {
                    const newItems = prevState.items.filter(
                        (item) => item.product._id !== product._id
                    );
                    return { items: newItems, itemCount: newItems.length };
                } else {
                    const newItem: WishlistItem = {
                        product,
                        addedAt: new Date().toISOString(),
                    };
                    const newItems = [...prevState.items, newItem];
                    return { items: newItems, itemCount: newItems.length };
                }
            });
        },
        []
    );

    // Check if item is in wishlist
    const isInWishlist = useCallback(
        (productId: string): boolean => {
            return state.items.some((item) => item.product._id === productId);
        },
        [state.items]
    );

    // Clear wishlist
    const clearWishlist = useCallback(() => {
        setState({ items: [], itemCount: 0 });
    }, []);

    const value: WishlistContextType = {
        ...state,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
    };

    return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

export const useWishlist = (): WishlistContextType => {
    const context = useContext(WishlistContext);
    if (!context) {
        throw new Error('useWishlist must be used within a WishlistProvider');
    }
    return context;
};
