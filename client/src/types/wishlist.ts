import type { Product } from './product';

export interface WishlistItem {
    product: Product;
    addedAt: string;
}

export interface WishlistState {
    items: WishlistItem[];
    itemCount: number;
}

export interface WishlistContextType extends WishlistState {
    addToWishlist: (product: Product) => void;
    removeFromWishlist: (productId: string) => void;
    toggleWishlist: (product: Product) => void;
    isInWishlist: (productId: string) => boolean;
    clearWishlist: () => void;
}
