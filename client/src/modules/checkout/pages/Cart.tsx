import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { Layout } from '@/modules/core/components/layout/Layout';
import { Breadcrumbs } from '@/modules/core/components/Breadcrumbs';
import { FiMinus, FiPlus, FiTrash2, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import axiosClient from '@/api/axiosClient';
import { toast } from 'react-hot-toast';

interface TaxSettings {
    rate: number;
    label: string;
}

interface ShippingSettings {
    standardCost: number;
    freeShippingThreshold: number;
}

interface PublicSettings {
    tax: TaxSettings;
    shipping: ShippingSettings;
}

const Cart: React.FC = () => {
    const { items, itemCount, subtotal, updateQuantity, removeFromCart, clearCart } = useCartStore();
    const navigate = useNavigate();

    const prefetchCheckout = () => {
        import('@/modules/checkout/pages/Checkout');
    };

    // Settings state
    const [settings, setSettings] = useState<PublicSettings>({
        tax: { rate: 18, label: 'GST' },
        shipping: { standardCost: 50, freeShippingThreshold: 500 }
    });

    // Fetch settings on mount
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await axiosClient.get('/settings/public');
                const data = response.data;
                setSettings({
                    tax: data.tax || { rate: 18, label: 'GST' },
                    shipping: data.shipping || { standardCost: 50, freeShippingThreshold: 500 }
                });
            } catch (error) {
                console.error('Failed to fetch settings:', error);
            }
        };
        fetchSettings();
    }, []);

    const TAX_RATE = settings.tax.rate / 100;
    const SHIPPING_COST = itemCount > 0 ? (subtotal > settings.shipping.freeShippingThreshold ? 0 : settings.shipping.standardCost) : 0;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax + SHIPPING_COST;

    if (items.length === 0) {
        return (
            <Layout showSurface={false}>
                <div className="min-h-screen bg-gray-50 flex items-center justify-center pb-12 px-4 pt-[110px]">
                    <div className="text-center">
                        <FiShoppingBag className="mx-auto text-gray-400 text-6xl mb-4" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
                        <p className="text-gray-600 mb-8">Add some products to get started!</p>
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            Browse Products <FiArrowRight />
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout showSurface={false}>
            <div className="min-h-screen bg-gray-50 pt-[110px] pb-12 flex flex-col">
                <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <Breadcrumbs items={[{ label: 'Cart' }]} className="pl-2" />
                    </div>
                    <div className="flex items-center justify-between mb-8 pl-2">
                        <h1 className="text-lg font-semibold text-gray-900">Shopping Cart ({itemCount} items)</h1>
                        <button
                            onClick={() => {
                                toast((t) => (
                                    <div className="flex flex-col gap-3">
                                        <p className="font-medium text-gray-900">Are you sure you want to clear your cart?</p>
                                        <div className="flex gap-2 justify-end mt-2">
                                            <button
                                                onClick={() => toast.dismiss(t.id)}
                                                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={() => {
                                                    clearCart();
                                                    toast.dismiss(t.id);
                                                    toast.success('Cart cleared');
                                                }}
                                                className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors shadow-sm"
                                            >
                                                Clear Cart
                                            </button>
                                        </div>
                                    </div>
                                ), { duration: Infinity, id: 'clear-cart' });
                            }}
                            className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-2"
                        >
                            <FiTrash2 /> Clear Cart
                        </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-4">
                            {items.map((item) => {
                                const price = item.variant ? item.variant.price : item.product.price;
                                const stock = item.variant ? item.variant.stock : item.product.stock;

                                return (
                                    <div
                                        key={`${item.product._id}-${item.variant?._id || 'default'}`}
                                        className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition-shadow"
                                    >
                                        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                                            {/* Product Image */}
                                            <Link
                                                to={`/products/${item.product._id}`}
                                                className="flex-shrink-0 w-24 h-24 bg-gray-100 rounded-lg overflow-hidden"
                                            >
                                                <img
                                                    src={item.variant?.image || item.product.image}
                                                    alt={item.product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </Link>

                                            {/* Product Info */}
                                            <div className="flex-1 min-w-0">
                                                <Link
                                                    to={`/products/${item.product._id}`}
                                                    className="text-lg font-semibold text-gray-900 hover:text-indigo-600 block mb-1"
                                                >
                                                    {item.product.name}
                                                </Link>
                                                <p className="text-sm text-gray-600 mb-2">{item.product.brand}</p>
                                                {item.variant && (
                                                    <p className="text-sm text-gray-500 mb-2">
                                                        Variant: <span className="font-medium">{item.variant.name}</span>
                                                    </p>
                                                )}
                                                <p className="text-xl font-bold text-gray-900">₹{price.toFixed(2)}</p>
                                            </div>

                                            {/* Quantity & Remove */}
                                            <div className="flex-shrink-0 flex flex-col items-end justify-between">
                                                <button
                                                    onClick={() => removeFromCart(item.product._id, item.variant?._id)}
                                                    className="text-red-600 hover:text-red-700 p-2"
                                                >
                                                    <FiTrash2 className="text-xl" />
                                                </button>

                                                <div className="flex items-center border border-gray-300 rounded-lg">
                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(item.product._id, item.quantity - 1, item.variant?._id)
                                                        }
                                                        disabled={item.quantity <= 1}
                                                        className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <FiMinus />
                                                    </button>
                                                    <span className="px-4 py-2 font-medium text-gray-900 min-w-[3rem] text-center">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() =>
                                                            updateQuantity(item.product._id, item.quantity + 1, item.variant?._id)
                                                        }
                                                        disabled={item.quantity >= stock}
                                                        className="px-3 py-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                                    >
                                                        <FiPlus />
                                                    </button>
                                                </div>

                                                <p className="text-sm text-gray-500 mt-2">
                                                    {stock < 10 ? `Only ${stock} left` : 'In stock'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                                <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

                                <div className="space-y-4 mb-6">
                                    <div className="flex justify-between text-gray-600">
                                        <span>Subtotal</span>
                                        <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Tax ({settings.tax.label} {settings.tax.rate}%)</span>
                                        <span className="font-medium">₹{tax.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-gray-600">
                                        <span>Shipping</span>
                                        <span className="font-medium">
                                            {SHIPPING_COST === 0 ? (
                                                <span className="text-green-600">FREE</span>
                                            ) : (
                                                `₹${SHIPPING_COST.toFixed(2)}`
                                            )}
                                        </span>
                                    </div>
                                    {subtotal > 0 && subtotal < settings.shipping.freeShippingThreshold && (
                                        <p className="text-xs text-gray-500">
                                            Add ₹{(settings.shipping.freeShippingThreshold - subtotal).toFixed(2)} more for FREE shipping!
                                        </p>
                                    )}
                                </div>

                                <div className="border-t border-gray-200 pt-4 mb-6">
                                    <div className="flex justify-between text-lg font-bold text-gray-900">
                                        <span>Total</span>
                                        <span>₹{total.toFixed(2)}</span>
                                    </div>
                                </div>

                                <button
                                    className="w-full bg-indigo-700 text-white py-3 rounded-lg font-semibold hover:bg-indigo-800 transition-colors flex items-center justify-center gap-2 shadow-md"
                                    onClick={() => navigate('/checkout')}
                                    onMouseEnter={prefetchCheckout}
                                >
                                    Proceed to Checkout <FiArrowRight />
                                </button>

                                <Link
                                    to="/products"
                                    className="block text-center text-indigo-600 hover:text-indigo-700 font-medium mt-4"
                                >
                                    Continue Shopping
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Cart;
