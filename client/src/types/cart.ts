import type { Product, ProductVariant } from './product';

export interface CartItem {
    product: Product;
    variant?: ProductVariant;
    quantity: number;
    addedAt: string;
}

export interface CartState {
    items: CartItem[];
    itemCount: number;
    subtotal: number;
}

export interface CartContextType extends CartState {
    addToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
    removeFromCart: (productId: string, variantId?: string) => void;
    updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
    clearCart: () => void;
    isInCart: (productId: string, variantId?: string) => boolean;
}
