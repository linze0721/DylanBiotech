import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { useRazorpay } from './useRazorpay';
import { getPublicSettings } from '@/api/settingsAPI';
import { validateCoupon } from '@/api/couponAPI';
import { getAddresses } from '@/api/userAPI';
import { createCheckoutOrder, verifyPayment } from '@/api/paymentAPI';
import { createOrder } from '@/api/orderAPI';
import { Address } from '@/types/user';
import { PaymentMethod } from '@/types/order';

export const useCheckout = () => {
    const { user } = useAuth();
    const { items, subtotal, clearCart } = useCartStore();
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
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const shippingCost = subtotal > shippingSettings.freeShippingThreshold ? 0 : shippingSettings.standardCost;
    const tax = discountedSubtotal * TAX_RATE;
    const total = discountedSubtotal + tax + shippingCost;

    // Fetch payment and settings config
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const settings = await getPublicSettings();
                if (settings) {
                    setPaymentConfig(settings.payment?.razorpay);
                    if (settings.tax) {
                        setTaxSettings(settings.tax);
                    }
                    if (settings.shipping) {
                        setShippingSettings(settings.shipping);
                    }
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
            const response = await validateCoupon(couponCode, subtotal);

            if (response?.isValid) {
                setDiscount(response.discount);
                setCouponSuccess(`Coupon applied! You saved ₹${response.discount.toFixed(2)}`);
            } else {
                setCouponError(response?.message || 'Invalid coupon code');
            }
        } catch (err: unknown) {
            setCouponError(err instanceof Error ? err.message : 'Failed to apply coupon');
            setDiscount(0);
        } finally {
            setValidatingCoupon(false);
        }
    };

    // Fetch user addresses
    useEffect(() => {
        const fetchAddresses = async () => {
            try {
                // Use getAddresses which returns Address[] directly
                const addresses = await getAddresses();
                if (Array.isArray(addresses)) {
                    setAddresses(addresses);
                    const defaultAddr = addresses.find((addr: Address) => addr.isDefault);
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

    // Track if order was placed to prevent cart-empty redirect
    const orderPlacedRef = useRef(false);

    // Redirect if cart is empty (but NOT after a successful order)
    useEffect(() => {
        if (items.length === 0 && !orderPlacedRef.current) {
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
            const response = await createCheckoutOrder(total);

            if (!response?.order) throw new Error('Failed to create payment order');
            const { order } = response;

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
                        await verifyPayment({
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        });

                        // Create order in backend
                        await createBackendOrder('ONLINE', 'Paid', response.razorpay_payment_id);
                    } catch (err: unknown) {
                        setError(err instanceof Error ? err.message : 'Payment verification failed');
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
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to initialize payment');
            setLoading(false);
        }
    };

    const createBackendOrder = async (method: string, paymentStatus?: string, transactionId?: string) => {
        const orderItems = items.map(item => ({
            productId: item.product._id,
            variantId: item.variant?._id,
            quantity: item.quantity
        }));

        const response = await createOrder({
            items: orderItems,
            addressId: selectedAddressId,
            paymentMethod: method,
            paymentStatus,
            transactionId,
            orderNotes,
            couponCode: discount > 0 ? couponCode : undefined
        });

        if (!response?._id) {
            throw new Error('Failed to place order');
        }

        // Mark order as placed BEFORE clearing cart to prevent
        // the cart-empty useEffect from redirecting to /cart
        orderPlacedRef.current = true;
        navigate(`/order-confirmation/${response._id}`);
        clearCart();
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
            } catch (err: unknown) {
                setError(err instanceof Error ? err.message : 'Failed to place order');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleRemoveCoupon = () => {
        setDiscount(0);
        setCouponCode('');
        setCouponSuccess('');
    };

    return {
        // Data
        items,
        subtotal,
        addresses,
        selectedAddressId,
        paymentMethod,
        orderNotes,
        loading,
        error,
        paymentConfig,
        razorpayLoaded,
        // Coupon
        couponCode,
        discount,
        couponError,
        couponSuccess,
        validatingCoupon,
        // Settings
        taxSettings,
        shippingCost,
        tax,
        total,
        // Actions
        setSelectedAddressId,
        setPaymentMethod,
        setOrderNotes,
        setCouponCode,
        handleApplyCoupon,
        handleRemoveCoupon,
        handlePlaceOrder,
    };
};
