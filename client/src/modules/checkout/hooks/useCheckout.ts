import { useState, useEffect } from 'react';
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
    const shippingCost = subtotal > shippingSettings.freeShippingThreshold ? 0 : shippingSettings.standardCost;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax + shippingCost;

    // Fetch payment and settings config
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const { data: response } = await getPublicSettings();
                if (response.success && response.data) {
                    const settings = response.data;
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
            const { data: response } = await validateCoupon(couponCode, subtotal);

            if (response.success && response.data && response.data.isValid) {
                setDiscount(response.data.discount);
                setCouponSuccess(`Coupon applied! You saved ₹${response.data.discount.toFixed(2)}`);
            } else {
                setCouponError(response.message || 'Invalid coupon code');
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
            const { data: response } = await createCheckoutOrder(total - discount);

            if (!response.success || !response.data) throw new Error(response.message || 'Failed to create payment order');
            const { order } = response.data;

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

        const { data: response } = await createOrder({
            items: orderItems,
            addressId: selectedAddressId,
            paymentMethod: method,
            paymentStatus,
            transactionId,
            orderNotes,
            couponCode: discount > 0 ? couponCode : undefined
        });

        if (!response.success) {
            throw new Error(response.error || response.message || 'Failed to place order');
        }

        clearCart();
        navigate(`/order-confirmation/${response.data.order._id}`);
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
