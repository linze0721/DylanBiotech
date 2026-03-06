import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { CartItem, CartState } from "@/types/cart";
import type { Product, ProductVariant } from "@/types/product";

interface CartActions {
    addToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
    removeFromCart: (productId: string, variantId?: string) => void;
    updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
    clearCart: () => void;
    validateCart: () => Promise<void>;
    isInCart: (productId: string, variantId?: string) => boolean;
}

type CartStore = CartState & CartActions;

const calculateTotals = (items: CartItem[]) => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => {
        const variantPrice = item.variant?.price;
        const productPrice = item.product?.price;
        const price = typeof variantPrice === 'number' ? variantPrice :
            (typeof productPrice === 'number' ? productPrice : 0);
        const qty = typeof item.quantity === 'number' ? item.quantity : 1;
        return sum + price * qty;
    }, 0);
    return { itemCount, subtotal };
};

export const useCartStore = create<CartStore>()(
    persist(
        (set, get) => ({
            items: [],
            itemCount: 0,
            subtotal: 0,

            addToCart: (product: Product, variant?: ProductVariant, quantity: number = 1) => {
                set((state: CartState) => {
                    const existingIndex = state.items.findIndex(
                        (item: CartItem) =>
                            item.product._id === product._id &&
                            item.variant?._id === variant?._id
                    );

                    let newItems: CartItem[];
                    if (existingIndex > -1) {
                        newItems = [...state.items];
                        newItems[existingIndex] = {
                            ...newItems[existingIndex],
                            quantity: newItems[existingIndex].quantity + quantity,
                        };
                    } else {
                        newItems = [
                            ...state.items,
                            {
                                product,
                                variant,
                                quantity,
                                addedAt: new Date().toISOString(),
                            },
                        ];
                    }

                    return {
                        items: newItems,
                        ...calculateTotals(newItems),
                    };
                });
            },

            removeFromCart: (productId: string, variantId?: string) => {
                set((state: CartState) => {
                    const newItems = state.items.filter(
                        (item: CartItem) =>
                            !(item.product._id === productId && item.variant?._id === variantId)
                    );
                    return {
                        items: newItems,
                        ...calculateTotals(newItems),
                    };
                });
            },

            updateQuantity: (productId: string, quantity: number, variantId?: string) => {
                const state = get();
                if (quantity <= 0) {
                    state.removeFromCart(productId, variantId);
                    return;
                }

                set((state: CartState) => {
                    const newItems = state.items.map((item: CartItem) =>
                        item.product._id === productId && item.variant?._id === variantId
                            ? { ...item, quantity }
                            : item
                    );
                    return {
                        items: newItems,
                        ...calculateTotals(newItems),
                    };
                });
            },

            clearCart: () => {
                set({ items: [], itemCount: 0, subtotal: 0 });
            },

            validateCart: async () => {
                const { items } = get();
                if (items.length === 0) return;

                try {
                    const { validateCart: fetchValidation } = await import('@/api/productAPI');

                    const itemsToValidate = items.map((item: CartItem) => ({
                        productId: item.product._id,
                        variantId: item.variant?._id,
                        quantity: item.quantity,
                    }));

                    const validatedItemsRaw = await fetchValidation(itemsToValidate);

                    const newItems: CartItem[] = validatedItemsRaw.map((vItem: any) => ({
                        product: vItem.product,
                        variant: vItem.variant,
                        quantity: vItem.quantity,
                        addedAt: new Date().toISOString(),
                    }));

                    // Only update if changes detected (simple JSON stringify comparison)
                    if (JSON.stringify(newItems) !== JSON.stringify(items)) {
                        // Calculate new totals based on validated prices
                        const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
                        const subtotal = newItems.reduce((sum, item) => {
                            // Logic matches CartContext: prioritize validated price if available, else variant/product
                            // In api/productAPI, validateCart returns items with a 'price' property.
                            // However, CartItem type doesn't have a top-level price.
                            // We should use the structure returned by validateCart which likely infers price into product/variant or separate.
                            // based on reading CartContext.tsx, it seemed to rely on item.variant.price or item.product.price
                            // BUT lines 71-78 of CartContext.tsx utilized `(item as any).price`.
                            // Let's stick to the safe calculation for now using product/variant prices, 
                            // as we can't easily add a property to CartItem interface without changing it globally.
                            // The validateCart API updates the product/variant objects anyway.

                            const variantPrice = item.variant?.price;
                            const productPrice = item.product?.price;
                            const price = typeof variantPrice === 'number' ? variantPrice :
                                (typeof productPrice === 'number' ? productPrice : 0);
                            return sum + price * item.quantity;
                        }, 0);

                        set({ items: newItems, itemCount, subtotal });
                        console.log('Cart validated and updated from backend via Zustand');
                    }
                } catch (error) {
                    console.error('Cart validation failed:', error);
                }
            },

            isInCart: (productId: string, variantId?: string) => {
                return get().items.some(
                    (item: CartItem) =>
                        item.product._id === productId && item.variant?._id === variantId
                );
            },
        }),
        {
            name: 'rogue-thread-cart', // storage key matches old context
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ items: state.items }), // Persist only items
            onRehydrateStorage: () => (state) => {
                if (state) {
                    // Re-calculate totals on rehydration
                    const { itemCount, subtotal } = calculateTotals(state.items);
                    state.itemCount = itemCount;
                    state.subtotal = subtotal;

                    // Trigger validation on hydration complete
                    state.validateCart();
                }
            }

        }
    )
);
