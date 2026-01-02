import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/apiFetch';
import { useRazorpay } from '../hooks/useRazorpay';
import { Layout } from '@/components/layout/Layout';
import { Address } from '../types/user';
import { PaymentMethod } from '../types/order';
import {
    FiMapPin,
    FiCreditCard,
    FiCheck,
    FiPlus
} from 'react-icons/fi';

const Checkout: React.FC = () => {
    const { user } = useAuth();
    const { items, subtotal, clearCart } = useCart();
    const navigate = useNavigate();
    const { loaded: razorpayLoaded, Razorpay } = useRazorpay();

    const [addresses, setAddresses] = useState<Address[]>([]);
    const [selectedAddressId, setSelectedAddressId] = useState<string>('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.COD);
    const [orderNotes, setOrderNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [paymentConfig, setPaymentConfig] = useState<{ enabled: boolean; keyId: string } | null>(null);

    // Coupon state
    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [couponError, setCouponError] = useState('');
    const [couponSuccess, setCouponSuccess] = useState('');
    const [validatingCoupon, setValidatingCoupon] = useState(false);

    // Settings state
    const [taxSettings, setTaxSettings] = useState({ rate: 18, label: 'GST' });
    const [shippingSettings, setShippingSettings] = useState({ standardCost: 50, freeShippingThreshold: 500 });

    const TAX_RATE = taxSettings.rate / 100;
    const shippingCost = subtotal > shippingSettings.freeShippingThreshold ? 0 : shippingSettings.standardCost;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax + shippingCost;

    // Fetch payment and settings config
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await apiFetch('/settings/public');
                const data = await res.json();
                setPaymentConfig(data.payment?.razorpay);
                if (data.tax) {
                    setTaxSettings(data.tax);
                }
                if (data.shipping) {
                    setShippingSettings(data.shipping);
                }
            } catch (err) {
                console.error('Error fetching settings:', err);
            }
        };
        fetchSettings();
    }, []);

    const handleApplyCoupon = async () => {
        if (!couponCode) return;

        setValidatingCoupon(true);
        setCouponError('');
        setCouponSuccess('');

        try {
            const res = await apiFetch('/coupons/validate', {
                method: 'POST',
                body: JSON.stringify({ code: couponCode, amount: subtotal })
            });
            const data = await res.json();

            if (data.isValid) {
                setDiscount(data.discount);
                setCouponSuccess(`Coupon applied! You saved ₹${data.discount.toFixed(2)}`);
            } else {
                setCouponError('Invalid coupon code');
            }
        } catch (err: any) {
            setCouponError(err.message || 'Failed to apply coupon');
            setDiscount(0);
        } finally {
            setValidatingCoupon(false);
        }
    };

    // Fetch user addresses
    useEffect(() => {
        const fetchAddresses = async () => {
            try {
                const res = await apiFetch('/users/profile');
                const data = await res.json();
                if (data.addresses) {
                    setAddresses(data.addresses);
                    // Select default address if available
                    const defaultAddr = data.addresses.find((addr: Address) => addr.isDefault);
                    if (defaultAddr) {
                        setSelectedAddressId(defaultAddr._id);
                    }
                }
            } catch (err) {
                console.error('Error fetching addresses:', err);
            }
        };

        if (user) {
            fetchAddresses();
        }
    }, [user]);

    // Redirect if cart is empty
    useEffect(() => {
        if (items.length === 0) {
            navigate('/cart');
        }
    }, [items, navigate]);

    const handleRazorpayPayment = async () => {
        if (!razorpayLoaded || !Razorpay || !paymentConfig) {
            setError('Payment system not ready. Please try again.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Create Razorpay order
            const res = await apiFetch('/payment/checkout', {
                method: 'POST',
                body: JSON.stringify({ amount: total - discount })
            });
            const { order } = await res.json();

            const options = {
                key: paymentConfig.keyId,
                amount: order.amount,
                currency: order.currency,
                order_id: order.id,
                name: 'DylanBiotech',
                description: 'Purchase Order',
                handler: async (response: any) => {
                    try {
                        // Verify payment
                        await apiFetch('/payment/verify', {
                            method: 'POST',
                            body: JSON.stringify({
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            })
                        });

                        // Create order in backend
                        await createBackendOrder('ONLINE', 'Paid', response.razorpay_payment_id);
                    } catch (err: any) {
                        setError(err.message || 'Payment verification failed');
                        setLoading(false);
                    }
                },
                modal: {
                    ondismiss: () => {
                        setLoading(false);
                    }
                },
                theme: {
                    color: '#4F46E5'
                }
            };

            const rzp = new Razorpay(options);
            rzp.open();
        } catch (err: any) {
            setError(err.message || 'Failed to initialize payment');
            setLoading(false);
        }
    };

    const createBackendOrder = async (method: string, paymentStatus?: string, transactionId?: string) => {
        const orderItems = items.map(item => ({
            productId: item.product._id,
            variantId: item.variant?._id,
            quantity: item.quantity
        }));

        const res = await apiFetch('/orders', {
            method: 'POST',
            body: JSON.stringify({
                items: orderItems,
                addressId: selectedAddressId,
                paymentMethod: method,
                paymentStatus,
                transactionId,
                orderNotes,
                couponCode: discount > 0 ? couponCode : undefined
            })
        });
        const data = await res.json();

        if (!res.ok) {
            throw new Error(data.error || data.message || 'Failed to place order');
        }

        clearCart();
        navigate(`/order-confirmation/${data.order._id}`);
    };

    const handlePlaceOrder = async () => {
        if (!selectedAddressId) {
            setError('Please select a delivery address');
            return;
        }

        if (paymentMethod === PaymentMethod.ONLINE) {
            await handleRazorpayPayment();
        } else {
            setLoading(true);
            setError('');

            try {
                await createBackendOrder('COD');
            } catch (err: any) {
                setError(err.message || 'Failed to place order');
            } finally {
                setLoading(false);
            }
        }
    };

    if (items.length === 0) {
        return null;
    }

    return (
        <Layout surfaceHeight={80}>
            <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
                <div className="max-w-7xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Delivery Address */}
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <FiMapPin className="text-indigo-600 text-xl" />
                                    <h2 className="text-xl font-bold text-gray-900">Delivery Address</h2>
                                </div>

                                {addresses.length === 0 ? (
                                    <div className="text-center py-8">
                                        <p className="text-gray-600 mb-4">No saved addresses</p>
                                        <button
                                            onClick={() => navigate('/profile?tab=addresses')}
                                            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                        >
                                            <FiPlus /> Add Address
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                                            {addresses.map((address) => (
                                                <label
                                                    key={address._id}
                                                    className={`flex-shrink-0 w-72 p-4 border-2 rounded-lg cursor-pointer transition-all ${selectedAddressId === address._id
                                                        ? 'border-indigo-600 bg-indigo-50'
                                                        : 'border-gray-200 hover:border-indigo-300'
                                                        }`}
                                                >
                                                    <div className="flex items-start gap-3">
                                                        <input
                                                            type="radio"
                                                            name="address"
                                                            value={address._id}
                                                            checked={selectedAddressId === address._id}
                                                            onChange={() => setSelectedAddressId(address._id)}
                                                            className="mt-1 flex-shrink-0"
                                                        />
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <span className="font-semibold text-gray-900 truncate">{address.name}</span>
                                                                {address.isDefault && (
                                                                    <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded flex-shrink-0">
                                                                        Default
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="text-sm text-gray-600">{address.phone}</p>
                                                            <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                                                {address.street}
                                                                {address.landmark && `, ${address.landmark}`}
                                                            </p>
                                                            <p className="text-sm text-gray-600 truncate">
                                                                {address.city}, {address.state} {address.zipCode}
                                                            </p>
                                                            <p className="text-sm text-gray-600 truncate">{address.country}</p>
                                                        </div>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                        <button
                                            onClick={() => navigate('/profile?tab=addresses')}
                                            className="w-full py-3 mt-4 !border-2 !border-dashed !border-gray-300 rounded-lg text-indigo-600 hover:!border-indigo-600 hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <FiPlus className="text-xl" />
                                            <span className="font-medium">Add New Address</span>
                                        </button>
                                    </>
                                )}
                            </div>

                            {/* Payment Method */}
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <FiCreditCard className="text-indigo-600 text-xl" />
                                    <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
                                </div>

                                <div className="space-y-3">
                                    <label className="block p-4 border-2 rounded-lg cursor-pointer hover:border-indigo-300 transition-all">
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                name="payment"
                                                value={PaymentMethod.COD}
                                                checked={paymentMethod === PaymentMethod.COD}
                                                onChange={() => setPaymentMethod(PaymentMethod.COD)}
                                            />
                                            <div>
                                                <p className="font-semibold text-gray-900">Cash on Delivery</p>
                                                <p className="text-sm text-gray-600">Pay when you receive</p>
                                            </div>
                                        </div>
                                    </label>

                                    <label className={`block p-4 border-2 rounded-lg cursor-pointer transition-all ${!paymentConfig?.enabled ? 'opacity-60 cursor-not-allowed' : 'hover:border-indigo-300'
                                        }`}>
                                        <div className="flex items-center gap-3">
                                            <input
                                                type="radio"
                                                name="payment"
                                                value={PaymentMethod.ONLINE}
                                                checked={paymentMethod === PaymentMethod.ONLINE}
                                                onChange={() => setPaymentMethod(PaymentMethod.ONLINE)}
                                                disabled={!paymentConfig?.enabled || !razorpayLoaded}
                                            />
                                            <div>
                                                <p className="font-semibold text-gray-900">Online Payment</p>
                                                <p className="text-sm text-gray-600">
                                                    {paymentConfig?.enabled
                                                        ? 'Pay securely with Razorpay'
                                                        : 'Currently unavailable'}
                                                </p>
                                            </div>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {/* Order Notes */}
                            <div className="bg-white rounded-xl shadow-sm p-6">
                                <h3 className="font-semibold text-gray-900 mb-3">Order Notes (Optional)</h3>
                                <textarea
                                    value={orderNotes}
                                    onChange={(e) => setOrderNotes(e.target.value)}
                                    placeholder="Any special instructions?"
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    rows={3}
                                />
                            </div>
                        </div>

                        {/* Order Summary */}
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
                                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                            placeholder="Coupon Code"
                                            className="flex-1 p-2 border border-gray-300 rounded-lg text-sm uppercase"
                                            disabled={discount > 0}
                                        />
                                        {discount > 0 ? (
                                            <button
                                                onClick={() => {
                                                    setDiscount(0);
                                                    setCouponCode('');
                                                    setCouponSuccess('');
                                                }}
                                                className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100"
                                            >
                                                Remove
                                            </button>
                                        ) : (
                                            <button
                                                onClick={handleApplyCoupon}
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
                                    onClick={handlePlaceOrder}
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
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default Checkout;
