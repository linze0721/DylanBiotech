import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from "@/utils/apiFetch";
import { Layout } from '@/modules/core/components/layout/Layout';
import { Order } from "@/types/order";
import { FiCheckCircle, FiPackage, FiMapPin, FiArrowRight, FiRotateCcw } from "react-icons/fi";
import { ReturnRequestModal } from '@/modules/auth/components/profile/ReturnRequestModal';

const OrderConfirmation: React.FC = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [returnModalOpen, setReturnModalOpen] = useState(false);

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                const res = await apiFetch(`/orders/${orderId}`);
                if (!res.ok) {
                    throw new Error('Order not found');
                }
                const response = await res.json();
                if (response.success && response.data) {
                    setOrder(response.data.order);
                } else {
                    throw new Error(response.message || 'Failed to load order');
                }
            } catch (err: any) {
                setError(err.message || 'Failed to load order');
            } finally {
                setLoading(false);
            }
        };

        if (orderId) {
            fetchOrder();
        }
    }, [orderId]);

    const handleReturnSuccess = () => {
        // Refresh order data
        if (orderId) {
            const fetchOrder = async () => {
                try {
                    const res = await apiFetch(`/orders/${orderId}`);
                    const data = await res.json();
                    setOrder(data.order);
                } catch (err) {
                    console.error("Failed to refresh order", err);
                }
            };
            fetchOrder();
        }
    };

    if (loading) {
        return (
            <Layout surfaceHeight={80}>
                <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading order details...</p>
                    </div>
                </div>
            </Layout>
        );
    }

    if (error || !order) {
        return (
            <Layout surfaceHeight={80}>
                <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                    <div className="text-center">
                        <p className="text-red-600 mb-4">{error || 'Order not found'}</p>
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout surfaceHeight={80}>
            <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl mx-auto">
                    {/* Success Header */}
                    <div className="bg-white rounded-xl shadow-sm p-8 mb-6 text-center">
                        <FiCheckCircle className="text-green-500 text-6xl mx-auto mb-4" />
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
                        <p className="text-gray-600 mb-4">
                            Thank you for your purchase. Your order has been received.
                        </p>
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-50 rounded-lg">
                            <FiPackage className="text-indigo-600" />
                            <span className="font-semibold text-indigo-900">Order #{order.orderNumber}</span>
                        </div>
                    </div>

                    {/* Order Details */}
                    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-6">Order Details</h2>

                        {/* Items */}
                        <div className="space-y-4 mb-6">
                            {order.items.map((item, index) => (
                                <div key={index} className="flex gap-4 pb-4 border-b last:border-0">
                                    <img
                                        src={item.variant?.image || item.productImage}
                                        alt={item.productName}
                                        className="w-20 h-20 object-cover rounded-lg"
                                    />
                                    <div className="flex-1">
                                        <h3 className="font-semibold text-gray-900">{item.productName}</h3>
                                        <p className="text-sm text-gray-600">{item.brand}</p>
                                        {item.variant && (
                                            <p className="text-sm text-gray-600">Variant: {item.variant.name}</p>
                                        )}
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="text-sm text-gray-600">Quantity: {item.quantity}</span>
                                            <span className="font-semibold text-gray-900">₹{item.price.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pricing */}
                        <div className="space-y-2 mb-6 pb-6 border-b">
                            <div className="flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>₹{order.subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Tax (GST {(order.taxRate * 100).toFixed(0)}%)</span>
                                <span>₹{order.tax.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Shipping</span>
                                <span>
                                    {order.shippingCost === 0 ? (
                                        <span className="text-green-600">FREE</span>
                                    ) : (
                                        `₹${order.shippingCost.toFixed(2)}`
                                    )}
                                </span>
                            </div>
                        </div>

                        <div className="flex justify-between text-xl font-bold text-gray-900">
                            <span>Total</span>
                            <span>₹{order.total.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Delivery Address */}
                    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                        <div className="flex items-center gap-3 mb-4">
                            <FiMapPin className="text-indigo-600 text-xl" />
                            <h2 className="text-xl font-bold text-gray-900">Delivery Address</h2>
                        </div>
                        <div className="text-gray-700">
                            <p className="font-semibold">{order.shippingAddress.name}</p>
                            <p>{order.shippingAddress.phone}</p>
                            <p className="mt-2">{order.shippingAddress.street}</p>
                            {order.shippingAddress.landmark && <p>{order.shippingAddress.landmark}</p>}
                            <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                            <p>{order.shippingAddress.country}</p>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Information</h2>
                        <div className="flex items-center justify-between">
                            <span className="text-gray-700">Payment Method</span>
                            <span className="font-semibold text-gray-900">{order.paymentInfo.method}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-gray-700">Payment Status</span>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${order.paymentInfo.status === 'Paid'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                {order.paymentInfo.status}
                            </span>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-4">
                        <Link
                            to="/products"
                            className="flex-1 text-center px-6 py-3 bg-white border-2 border-indigo-600 text-indigo-600 rounded-lg font-semibold hover:bg-indigo-50 transition-colors"
                        >
                            Continue Shopping
                        </Link>
                        <Link
                            to="/profile?tab=orders"
                            className="flex-1 text-center px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                        >
                            View All Orders <FiArrowRight />
                        </Link>
                    </div>

                    {/* Return Action */}
                    {order.status === 'Delivered' && (
                        <div className="mt-6 flex justify-center">
                            {order.returnInfo ? (
                                <div className={`px-6 py-4 rounded-lg bg-gray-50 border border-gray-200 w-full text-center`}>
                                    <h3 className="font-semibold text-gray-900 mb-1">Return Status: {order.returnInfo.status}</h3>
                                    <p className="text-sm text-gray-500">
                                        Submitted on {new Date(order.returnInfo.requestedAt || '').toLocaleDateString()}
                                    </p>
                                </div>
                            ) : (
                                <button
                                    onClick={() => setReturnModalOpen(true)}
                                    className="text-indigo-600 font-semibold hover:text-indigo-800 flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-indigo-50 transition-colors"
                                >
                                    <FiRotateCcw /> Request Return / Refund
                                </button>
                            )}
                        </div>
                    )}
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
