import React from 'react';
import { FiCheck } from 'react-icons/fi';

interface OrderSummaryItem {
    product: {
        _id: string;
        name: string;
        image: string;
    };
    variant?: {
        _id?: string;
        name?: string;
        image?: string;
    };
    quantity: number;
}

interface OrderSummaryProps {
    items: OrderSummaryItem[];
    subtotal: number;
    taxSettings: { rate: number; label: string };
    tax: number;
    shippingCost: number;
    discount: number;
    total: number;
    // Coupon
    couponCode: string;
    couponError: string;
    couponSuccess: string;
    validatingCoupon: boolean;
    onCouponCodeChange: (code: string) => void;
    onApplyCoupon: () => void;
    onRemoveCoupon: () => void;
    // Order
    loading: boolean;
    error: string;
    selectedAddressId: string;
    onPlaceOrder: () => void;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
    items,
    subtotal,
    taxSettings,
    tax,
    shippingCost,
    discount,
    total,
    couponCode,
    couponError,
    couponSuccess,
    validatingCoupon,
    onCouponCodeChange,
    onApplyCoupon,
    onRemoveCoupon,
    loading,
    error,
    selectedAddressId,
    onPlaceOrder,
}) => {
    return (
        <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-24">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>

                <div className="space-y-3 mb-6">
                    {items.map((item) => (
                        <div key={`${item.product._id}-${item.variant?._id}`} className="flex gap-3">
                            <img
                                src={item.variant?.image || item.product.image}
                                alt={item.product.name}
                                className="w-16 h-16 object-cover rounded-lg"
                            />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                    {item.product.name}
                                </p>
                                {item.variant && (
                                    <p className="text-xs text-gray-600">{item.variant.name}</p>
                                )}
                                <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="space-y-3 mb-6 pb-6 border-b">
                    <div className="flex justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                        <span>Tax ({taxSettings.label} {taxSettings.rate}%)</span>
                        <span className="font-medium">₹{tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                        <span>Shipping</span>
                        <span className="font-medium">
                            {shippingCost === 0 ? (
                                <span className="text-green-600">FREE</span>
                            ) : (
                                `₹${shippingCost.toFixed(2)}`
                            )}
                        </span>
                    </div>
                    {discount > 0 && (
                        <div className="flex justify-between text-green-600">
                            <span>Discount</span>
                            <span className="font-medium">-₹{discount.toFixed(2)}</span>
                        </div>
                    )}
                </div>

                {/* Coupon Code */}
                <div className="mb-6 pb-6 border-b">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={couponCode}
                            onChange={(e) => onCouponCodeChange(e.target.value.toUpperCase())}
                            placeholder="Coupon Code"
                            className="flex-1 p-2 border border-gray-300 rounded-lg text-sm uppercase"
                            disabled={discount > 0}
                        />
                        {discount > 0 ? (
                            <button
                                onClick={onRemoveCoupon}
                                className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100"
                            >
                                Remove
                            </button>
                        ) : (
                            <button
                                onClick={onApplyCoupon}
                                disabled={!couponCode || validatingCoupon}
                                className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                            >
                                {validatingCoupon ? '...' : 'Apply'}
                            </button>
                        )}
                    </div>
                    {couponError && (
                        <p className="text-red-500 text-xs mt-1">{couponError}</p>
                    )}
                    {couponSuccess && (
                        <p className="text-green-500 text-xs mt-1">{couponSuccess}</p>
                    )}
                </div>

                <div className="flex justify-between text-lg font-bold text-gray-900 mb-6">
                    <span>Total</span>
                    <span>₹{(total - discount).toFixed(2)}</span>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                        {error}
                    </div>
                )}

                <button
                    onClick={onPlaceOrder}
                    disabled={loading || !selectedAddressId}
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {loading ? (
                        'Placing Order...'
                    ) : (
                        <>
                            <FiCheck /> Place Order
                        </>
                    )}
                </button>

                <p className="text-xs text-gray-500 text-center mt-4">
                    By placing your order, you agree to our terms and conditions
                </p>
            </div>
        </div>
    );
};
