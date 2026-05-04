import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axiosClient from '@/api/axiosClient';
import { Layout } from '@/modules/core/components/layout/Layout';
import { Order } from "@/types/order";
import {
    FiCheckCircle, FiPackage, FiMapPin, FiArrowRight, FiRotateCcw,
    FiExternalLink, FiCreditCard, FiShield, FiPhone, FiMail,
    FiClock, FiShoppingBag, FiTruck, FiXCircle, FiHash
} from "react-icons/fi";
import { ReturnRequestModal } from '@/modules/auth/components/profile/ReturnRequestModal';
import OrderStatusTimeline from '@/modules/checkout/components/OrderStatusTimeline';
import { Breadcrumbs } from '@/modules/core/components/Breadcrumbs';
import { SectionCard, InfoRow } from '@dylan/ui';

/* ─── Animated Success Checkmark ─────────────────────────────────── */
const SuccessAnimation: React.FC = () => (
    <div className="relative flex items-center justify-center mb-6">
        {/* Outer glow ring */}
        <div className="absolute w-28 h-28 rounded-full bg-emerald-100 animate-ping opacity-20" />
        <div className="absolute w-24 h-24 rounded-full bg-emerald-50 animate-pulse" />
        {/* Main circle */}
        <div
            className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
            style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                animation: 'scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
            }}
        >
            <FiCheckCircle className="text-white text-4xl" strokeWidth={2.5} />
        </div>
        {/* Decorative dots */}
        {[...Array(6)].map((_, i) => (
            <div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-emerald-400"
                style={{
                    animation: `confettiBurst 0.8s ease-out ${0.2 + i * 0.08}s forwards`,
                    opacity: 0,
                    transform: `rotate(${i * 60}deg) translateY(-40px)`,
                }}
            />
        ))}
    </div>
);

/* ─── Cancelled State Header ─────────────────────────────────────── */
const CancelledAnimation: React.FC = () => (
    <div className="relative flex items-center justify-center mb-6">
        <div className="absolute w-24 h-24 rounded-full bg-red-50" />
        <div
            className="relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)' }}
        >
            <FiXCircle className="text-white text-4xl" strokeWidth={2.5} />
        </div>
    </div>
);

/* ─── CSS Keyframes (injected once) ──────────────────────────────── */
const StyleSheet: React.FC = () => (
    <style>{`
        @keyframes scaleIn {
            from { transform: scale(0); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
        }
        @keyframes confettiBurst {
            0% { opacity: 1; transform: scale(0) translateY(0); }
            100% { opacity: 0; transform: scale(1) translateY(-60px); }
        }
        @keyframes fadeSlideUp {
            from { opacity: 0; transform: translateY(16px); }
            to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
            0% { background-position: -200% center; }
            100% { background-position: 200% center; }
        }
    `}</style>
);

/* ─── Main Component ─────────────────────────────────────────────── */
const OrderConfirmation: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [returnModalOpen, setReturnModalOpen] = useState(false);
    const [cancelLoading, setCancelLoading] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [showCancelDialog, setShowCancelDialog] = useState(false);

    const fetchOrder = async () => {
        try {
            const response = await axiosClient.get(`/orders/${orderId}`);
            const data = response.data;
            setOrder(data.order || data);
        } catch (err: any) {
            setError(err.message || 'Failed to load order');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (orderId) fetchOrder();
    }, [orderId]);

    const handleReturnSuccess = () => {
        if (orderId) fetchOrder();
    };

    const handleCancelOrder = async () => {
        if (!orderId) return;
        setCancelLoading(true);
        try {
            await axiosClient.put(`/orders/${orderId}/cancel`, {
                reason: cancelReason || 'Cancelled by customer'
            });
            setShowCancelDialog(false);
            setCancelReason('');
            fetchOrder();
        } catch (err: any) {
            setError(err.message || 'Failed to cancel order');
        } finally {
            setCancelLoading(false);
        }
    };

    if (loading) {
        return (
            <Layout showSurface={false}>
                <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 flex items-center justify-center pt-[110px] pb-12">
                    <div className="text-center">
                        <div className="relative w-16 h-16 mx-auto mb-4">
                            <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
                            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-600 animate-spin" />
                        </div>
                        <p className="text-gray-500 font-medium">Loading your order...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    if (error || !order) {
        return (
            <Layout showSurface={false}>
                <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50/30 flex items-center justify-center pt-[110px] pb-12">
                    <div className="text-center max-w-md mx-auto px-6">
                        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                            <FiXCircle className="text-red-500 text-3xl" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mb-2">Order Not Found</h2>
                        <p className="text-gray-500 mb-6">{error || 'We couldn\'t find this order. It may have been removed or the link is invalid.'}</p>
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 hover:shadow-lg"
                        >
                            <FiShoppingBag /> Continue Shopping
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    const canCancel = !order.isCancelled && ['Pending', 'Confirmed'].includes(order.status);
    const orderDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return (
        <Layout showSurface={false}>
            <StyleSheet />
            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30 pt-[110px] pb-12 flex flex-col">
                <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8">
                    <div className="mb-6">
                        <Breadcrumbs items={[
                            { label: 'Orders', href: '/profile?tab=orders' },
                            { label: order.orderNumber || 'Order Details' }
                        ]} className="pl-2" />
                    </div>

                    {/* ─── Success / Cancelled Header ──────────────────────── */}
                    <div
                        className="relative rounded-3xl p-8 sm:p-10 mb-8 text-center overflow-hidden"
                        style={{
                            background: order.isCancelled
                                ? 'linear-gradient(135deg, #fef2f2 0%, #fff1f2 50%, #fecaca40 100%)'
                                : 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 50%, #d1fae540 100%)',
                            animation: 'fadeSlideUp 0.3s ease-out both',
                        }}
                    >
                        {/* Subtle pattern overlay */}
                        <div
                            className="absolute inset-0 opacity-[0.03]"
                            style={{
                                backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
                                backgroundSize: '24px 24px',
                            }}
                        />

                        <div className="relative z-10">
                            {order.isCancelled ? <CancelledAnimation /> : <SuccessAnimation />}

                            <h1 className={`text-2xl sm:text-3xl font-bold mb-2 ${order.isCancelled ? 'text-red-900' : 'text-gray-900'}`}>
                                {order.isCancelled ? 'Order Cancelled' : 'Order Placed Successfully!'}
                            </h1>
                            <p className="text-gray-500 mb-5 max-w-md mx-auto">
                                {order.isCancelled
                                    ? 'This order has been cancelled. A refund will be processed if applicable.'
                                    : 'Thank you for your purchase! We\'re getting your order ready.'}
                            </p>

                            {/* Quick info pills */}
                            <div className="flex flex-wrap items-center justify-center gap-3">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200/60 shadow-sm">
                                    <FiHash className="text-indigo-500" />
                                    <span className="text-sm font-bold text-gray-900">{order.orderNumber}</span>
                                </div>
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200/60 shadow-sm">
                                    <FiClock className="text-gray-400 text-sm" />
                                    <span className="text-sm text-gray-600">{orderDate}</span>
                                </div>
                                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border shadow-sm ${
                                    order.paymentInfo.status === 'Paid'
                                        ? 'bg-emerald-50/80 border-emerald-200/60 text-emerald-700'
                                        : 'bg-amber-50/80 border-amber-200/60 text-amber-700'
                                }`}>
                                    <FiCreditCard className="text-sm" />
                                    <span className="text-sm font-medium">{order.paymentInfo.method} · {order.paymentInfo.status}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ─── Estimated Delivery Banner ────────────────────────── */}
                    {order.estimatedDelivery && !order.isCancelled && order.status !== 'Delivered' && (
                        <div
                            className="flex items-center gap-4 p-5 mb-6 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-indigo-50/30"
                            style={{ animation: 'fadeSlideUp 0.5s ease-out 0.15s both' }}
                        >
                            <div className="w-11 h-11 rounded-xl bg-indigo-100 flex items-center justify-center flex-shrink-0">
                                <FiTruck className="text-indigo-600 text-xl" />
                            </div>
                            <div>
                                <p className="text-sm text-indigo-600 font-medium">Estimated Delivery</p>
                                <p className="text-lg font-bold text-indigo-900">
                                    {new Date(order.estimatedDelivery).toLocaleDateString('en-IN', {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ─── Order Status Timeline ───────────────────────────── */}
                    <div style={{ animation: 'fadeSlideUp 0.5s ease-out 0.2s both' }}>
                        <OrderStatusTimeline
                            currentStatus={order.status}
                            statusHistory={order.statusHistory || []}
                            isCancelled={order.isCancelled}
                        />
                    </div>

                    {/* ─── Tracking Information ─────────────────────────────── */}
                    {order.trackingInfo && (
                        <SectionCard
                            title="Tracking Information"
                            icon={<FiPackage className="text-lg" />}
                            className="mb-6"
                            delay={0.25}
                        >
                            <InfoRow
                                icon={<FiTruck />}
                                label="Carrier"
                                value={order.trackingInfo.carrier}
                            />
                            <InfoRow
                                icon={<FiHash />}
                                label="Tracking Number"
                                value={order.trackingInfo.trackingNumber}
                                mono
                            />
                            {order.trackingInfo.trackingUrl && (
                                <div className="mt-4">
                                    <a
                                        href={order.trackingInfo.trackingUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all text-sm font-semibold shadow-sm shadow-indigo-200 hover:shadow-md"
                                    >
                                        <FiExternalLink /> Track Your Package
                                    </a>
                                </div>
                            )}
                        </SectionCard>
                    )}

                    {/* ─── Two Column: Items + Address ─────────────────────── */}
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-6">

                        {/* Items & Pricing (3 cols) */}
                        <SectionCard
                            title="Order Items"
                            icon={<FiShoppingBag className="text-lg" />}
                            className="lg:col-span-3"
                            delay={0.3}
                        >
                            <div className="space-y-4 mb-6">
                                {order.items.map((item, index) => (
                                    <div key={index} className="flex gap-4 group">
                                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-100 group-hover:border-indigo-200 transition-colors">
                                            <img
                                                src={item.variant?.image || item.productImage}
                                                alt={item.productName}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="font-semibold text-gray-900 text-sm truncate">{item.productName}</h3>
                                            {item.brand && <p className="text-xs text-gray-400">{item.brand}</p>}
                                            {item.variant && (
                                                <p className="text-xs text-indigo-500 font-medium mt-0.5">{item.variant.name}</p>
                                            )}
                                            <div className="flex items-center justify-between mt-1.5">
                                                <span className="text-xs px-2 py-0.5 bg-gray-50 text-gray-500 rounded-md">
                                                    Qty: {item.quantity}
                                                </span>
                                                <span className="font-bold text-gray-900 text-sm">₹{item.price.toFixed(2)}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Pricing breakdown */}
                            <div className="border-t border-dashed border-gray-200 pt-4 space-y-2.5">
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Subtotal</span>
                                    <span className="font-medium text-gray-700">₹{order.subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Tax (GST {(order.taxRate * 100).toFixed(0)}%)</span>
                                    <span className="font-medium text-gray-700">₹{order.tax.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-sm text-gray-500">
                                    <span>Shipping</span>
                                    <span className={`font-medium ${order.shippingCost === 0 ? 'text-emerald-600' : 'text-gray-700'}`}>
                                        {order.shippingCost === 0 ? 'FREE' : `₹${order.shippingCost.toFixed(2)}`}
                                    </span>
                                </div>
                                {order.discount > 0 && (
                                    <div className="flex justify-between text-sm text-emerald-600">
                                        <span>Discount</span>
                                        <span className="font-medium">-₹{order.discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between pt-3 border-t border-gray-100">
                                    <span className="text-base font-bold text-gray-900">Total</span>
                                    <span className="text-lg font-bold text-indigo-600">₹{order.total.toFixed(2)}</span>
                                </div>
                            </div>
                        </SectionCard>

                        {/* Address + Payment (2 cols) */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Delivery Address */}
                            <SectionCard
                                title="Delivery Address"
                                icon={<FiMapPin className="text-lg" />}
                                delay={0.35}
                            >
                                <div className="space-y-1.5">
                                    <p className="font-bold text-gray-900">{order.shippingAddress.name}</p>
                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <FiPhone className="text-xs flex-shrink-0" />
                                        <span>{order.shippingAddress.phone}</span>
                                    </div>
                                    <div className="mt-3 text-sm text-gray-600 leading-relaxed">
                                        <p>{order.shippingAddress.street}</p>
                                        {order.shippingAddress.landmark && (
                                            <p className="text-gray-400">{order.shippingAddress.landmark}</p>
                                        )}
                                        <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                                        <p>{order.shippingAddress.country}</p>
                                    </div>
                                </div>
                            </SectionCard>

                            {/* Payment Info */}
                            <SectionCard
                                title="Payment"
                                icon={<FiCreditCard className="text-lg" />}
                                delay={0.4}
                            >
                                <InfoRow
                                    icon={<FiCreditCard className="text-sm" />}
                                    label="Method"
                                    value={order.paymentInfo.method}
                                />
                                <div className="flex items-center justify-between py-3">
                                    <div className="flex items-center gap-2.5 text-gray-500 text-sm">
                                        <FiShield className="text-sm" />
                                        <span>Status</span>
                                    </div>
                                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                        order.paymentInfo.status === 'Paid'
                                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                                            : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                                    }`}>
                                        {order.paymentInfo.status}
                                    </span>
                                </div>
                            </SectionCard>

                            {/* Trust Badges */}
                            <div
                                className="rounded-2xl border border-gray-100 bg-gray-50/50 p-5"
                                style={{ animation: 'fadeSlideUp 0.5s ease-out 0.45s both' }}
                            >
                                <div className="flex items-center gap-2 mb-3">
                                    <FiShield className="text-emerald-600" />
                                    <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">Buyer Protection</span>
                                </div>
                                <div className="space-y-2.5">
                                    <div className="flex items-start gap-2.5">
                                        <FiCheckCircle className="text-emerald-500 flex-shrink-0 mt-0.5 text-sm" />
                                        <span className="text-xs text-gray-500 leading-relaxed">Your payment is 100% secure and encrypted</span>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <FiCheckCircle className="text-emerald-500 flex-shrink-0 mt-0.5 text-sm" />
                                        <span className="text-xs text-gray-500 leading-relaxed">Easy returns within 7 days of delivery</span>
                                    </div>
                                    <div className="flex items-start gap-2.5">
                                        <FiCheckCircle className="text-emerald-500 flex-shrink-0 mt-0.5 text-sm" />
                                        <span className="text-xs text-gray-500 leading-relaxed">24/7 customer support available</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ─── Action Buttons ───────────────────────────────────── */}
                    <div
                        className="flex flex-col sm:flex-row gap-3 mb-6"
                        style={{ animation: 'fadeSlideUp 0.5s ease-out 0.5s both' }}
                    >
                        <Link
                            to="/products"
                            className="flex-1 text-center px-6 py-3.5 bg-white border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-indigo-300 hover:text-indigo-600 transition-all"
                        >
                            Continue Shopping
                        </Link>
                        <Link
                            to="/profile?tab=orders"
                            className="flex-1 text-center px-6 py-3.5 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200 hover:shadow-lg flex items-center justify-center gap-2"
                        >
                            View All Orders <FiArrowRight />
                        </Link>
                    </div>

                    {/* ─── Cancel Order Section ─────────────────────────────── */}
                    {canCancel && (
                        <div
                            className="rounded-2xl border border-gray-100 bg-white overflow-hidden"
                            style={{ animation: 'fadeSlideUp 0.5s ease-out 0.55s both' }}
                        >
                            {!showCancelDialog ? (
                                <button
                                    onClick={() => setShowCancelDialog(true)}
                                    className="w-full flex items-center justify-center gap-2 py-4 text-red-500 hover:text-red-700 hover:bg-red-50/50 transition-all text-sm font-medium"
                                >
                                    <FiXCircle /> Cancel this order
                                </button>
                            ) : (
                                <div className="p-6 bg-red-50/30 border-t-2 border-red-100">
                                    <h3 className="font-bold text-red-800 mb-3 flex items-center gap-2">
                                        <FiXCircle /> Cancel this order?
                                    </h3>
                                    <textarea
                                        className="w-full border border-red-200 rounded-xl p-3 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-red-300 bg-white resize-none"
                                        rows={3}
                                        placeholder="Reason for cancellation (optional)"
                                        value={cancelReason}
                                        onChange={(e) => setCancelReason(e.target.value)}
                                    />
                                    <div className="flex gap-3 justify-end">
                                        <button
                                            onClick={() => {
                                                setShowCancelDialog(false);
                                                setCancelReason('');
                                            }}
                                            className="px-5 py-2.5 text-sm text-gray-600 hover:text-gray-800 font-medium rounded-xl hover:bg-gray-100 transition-colors"
                                            disabled={cancelLoading}
                                        >
                                            Keep Order
                                        </button>
                                        <button
                                            onClick={handleCancelOrder}
                                            disabled={cancelLoading}
                                            className="px-5 py-2.5 text-sm bg-red-600 text-white rounded-xl hover:bg-red-700 font-semibold disabled:opacity-50 transition-all shadow-sm"
                                        >
                                            {cancelLoading ? 'Cancelling...' : 'Yes, Cancel Order'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ─── Cancellation Info ────────────────────────────────── */}
                    {order.isCancelled && order.cancellationReason && (
                        <div
                            className="rounded-2xl border border-red-100 bg-red-50/50 p-6 text-center mb-6"
                            style={{ animation: 'fadeSlideUp 0.5s ease-out 0.4s both' }}
                        >
                            <h3 className="font-bold text-red-800 mb-1 text-sm">Cancellation Reason</h3>
                            <p className="text-sm text-red-600">{order.cancellationReason}</p>
                            {order.cancelledAt && (
                                <p className="text-xs text-red-400 mt-2">
                                    Cancelled on {new Date(order.cancelledAt).toLocaleDateString('en-IN', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                    })}
                                </p>
                            )}
                        </div>
                    )}

                    {/* ─── Return Action ────────────────────────────────────── */}
                    {order.status === 'Delivered' && (
                        <div
                            className="rounded-2xl border border-gray-100 bg-white overflow-hidden mt-6"
                            style={{ animation: 'fadeSlideUp 0.5s ease-out 0.5s both' }}
                        >
                            {order.returnInfo ? (
                                <div className="px-6 py-5 text-center">
                                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl mb-2">
                                        <FiRotateCcw className="text-gray-600" />
                                        <span className="text-sm font-bold text-gray-900">
                                            Return Status: {order.returnInfo.status}
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-400">
                                        Submitted on {new Date(order.returnInfo.requestedAt || '').toLocaleDateString()}
                                    </p>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setReturnModalOpen(true)}
                                    className="w-full flex items-center justify-center gap-2 py-4 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50/50 transition-all text-sm font-medium"
                                >
                                    <FiRotateCcw /> Request Return / Refund
                                </button>
                            )}
                        </div>
                    )}

                    {/* ─── Help Footer ──────────────────────────────────────── */}
                    <div
                        className="mt-8 text-center text-xs text-gray-400 space-y-1"
                        style={{ animation: 'fadeSlideUp 0.5s ease-out 0.6s both' }}
                    >
                        <p>Need help with your order?</p>
                        <div className="flex items-center justify-center gap-4">
                            <a href="mailto:support@dylanbiotech.com" className="inline-flex items-center gap-1.5 text-indigo-500 hover:text-indigo-700 transition-colors">
                                <FiMail className="text-xs" /> Email Support
                            </a>
                            <span className="text-gray-200">|</span>
                            <a href="tel:+911234567890" className="inline-flex items-center gap-1.5 text-indigo-500 hover:text-indigo-700 transition-colors">
                                <FiPhone className="text-xs" /> Call Us
                            </a>
                        </div>
                    </div>

                </div>
            </div>

            {order && (
                <ReturnRequestModal
                    open={returnModalOpen}
                    onClose={() => setReturnModalOpen(false)}
                    orderId={order._id}
                    onSuccess={handleReturnSuccess}
                />
            )}
        </Layout>
    );
};

export default OrderConfirmation;
