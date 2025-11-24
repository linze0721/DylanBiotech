import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { CartContextType, CartItem, CartState } from '../types/cart';
import type { Product, ProductVariant } from '../types/product';

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = 'dylan-biotech-cart';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, setState] = useState<CartState>({
        items: [],
        itemCount: 0,
        subtotal: 0,
    });

    // Load cart from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem(CART_STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored) as CartItem[];
                updateCartState(parsed);
            }
        } catch (error) {
            console.error('Failed to load cart from localStorage:', error);
        }
    }, []);

    // Save cart to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
        } catch (error) {
            console.error('Failed to save cart to localStorage:', error);
        }
    }, [state.items]);

    // Helper to recalculate cart state
    const updateCartState = useCallback((items: CartItem[]) => {
        const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
        const subtotal = items.reduce((sum, item) => {
            const price = item.variant ? item.variant.price : item.product.price;
            return sum + price * item.quantity;
        }, 0);

        setState({ items, itemCount, subtotal });
    }, []);

    // Add item to cart
    const addToCart = useCallback(
        (product: Product, variant?: ProductVariant, quantity: number = 1) => {
            setState((prevState) => {
                const existingIndex = prevState.items.findIndex(
                    (item) =>
                        item.product._id === product._id &&
                        item.variant?._id === variant?._id
                );

                let newItems: CartItem[];
                if (existingIndex > -1) {
                    // Update quantity of existing item
                    newItems = [...prevState.items];
                    newItems[existingIndex] = {
                        ...newItems[existingIndex],
                        quantity: newItems[existingIndex].quantity + quantity,
                    };
                } else {
                    // Add new item
                    const newItem: CartItem = {
                        product,
                        variant,
                        quantity,
                        addedAt: new Date().toISOString(),
                    };
                    newItems = [...prevState.items, newItem];
                }

                const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
                const subtotal = newItems.reduce((sum, item) => {
                    const price = item.variant ? item.variant.price : item.product.price;
                    return sum + price * item.quantity;
                }, 0);

                return { items: newItems, itemCount, subtotal };
            });
        },
        []
    );

    // Remove item from cart
    const removeFromCart = useCallback((productId: string, variantId?: string) => {
        setState((prevState) => {
            const newItems = prevState.items.filter(
                (item) =>
                    !(item.product._id === productId && item.variant?._id === variantId)
            );

            const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
            const subtotal = newItems.reduce((sum, item) => {
                const price = item.variant ? item.variant.price : item.product.price;
                return sum + price * item.quantity;
            }, 0);

            return { items: newItems, itemCount, subtotal };
        });
    }, []);

    // Update item quantity
    const updateQuantity = useCallback(
        (productId: string, quantity: number, variantId?: string) => {
            if (quantity <= 0) {
                removeFromCart(productId, variantId);
                return;
            }

            setState((prevState) => {
                const newItems = prevState.items.map((item) =>
                    item.product._id === productId && item.variant?._id === variantId
                        ? { ...item, quantity }
                        : item
                );

                const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
                const subtotal = newItems.reduce((sum, item) => {
                    const price = item.variant ? item.variant.price : item.product.price;
                    return sum + price * item.quantity;
                }, 0);

                return { items: newItems, itemCount, subtotal };
            });
        },
        [removeFromCart]
    );

    // Clear cart
    const clearCart = useCallback(() => {
        setState({ items: [], itemCount: 0, subtotal: 0 });
    }, []);

    // Check if item is in cart
    const isInCart = useCallback(
        (productId: string, variantId?: string): boolean => {
            return state.items.some(
                (item) =>
                    item.product._id === productId && item.variant?._id === variantId
            );
        },
        [state.items]
    );

    const value: CartContextType = {
        ...state,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isInCart,
    };

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = (): CartContextType => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
