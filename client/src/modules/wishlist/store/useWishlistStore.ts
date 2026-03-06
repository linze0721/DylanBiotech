import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { WishlistState, WishlistItem } from '@/types/wishlist';
import type { Product } from '@/types/product';

interface WishlistActions {
    addToWishlist: (product: Product) => void;
    removeFromWishlist: (productId: string) => void;
    toggleWishlist: (product: Product) => void;
    isInWishlist: (productId: string) => boolean;
    clearWishlist: () => void;
}

type WishlistStore = WishlistState & WishlistActions;

export const useWishlistStore = create<WishlistStore>()(
    persist(
        (set, get) => ({
            items: [],
            itemCount: 0,

            addToWishlist: (product: Product) => {
                const { items } = get();
                const exists = items.some((item: any) => item.product._id === product._id);
                if (exists) return;

                const newItem: WishlistItem = {
                    product,
                    addedAt: new Date().toISOString(),
                };
                const newItems = [...items, newItem];
                set({ items: newItems, itemCount: newItems.length });
            },

            removeFromWishlist: (productId: string) => {
                const { items } = get();
                const newItems = items.filter((item: any) => item.product._id !== productId);
                set({ items: newItems, itemCount: newItems.length });
            },

            toggleWishlist: (product: Product) => {
                const { items } = get();
                const exists = items.some((item: any) => item.product._id === product._id);

                if (exists) {
                    const newItems = items.filter((item: any) => item.product._id !== product._id);
                    set({ items: newItems, itemCount: newItems.length });
                } else {
                    const newItem: WishlistItem = {
                        product,
                        addedAt: new Date().toISOString(),
                    };
                    const newItems = [...items, newItem];
                    set({ items: newItems, itemCount: newItems.length });
                }
            },

            isInWishlist: (productId: string) => {
                return get().items.some((item: any) => item.product._id === productId);
            },

            clearWishlist: () => {
                set({ items: [], itemCount: 0 });
            },
        }),
        {
            name: 'rogue-thread-wishlist',
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ items: state.items, itemCount: state.items.length }),
        }
    )
);
