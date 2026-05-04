import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axiosClient from "@/api/axiosClient";
import { toast } from "react-hot-toast";
import { Layout } from "@/modules/core/components/layout/Layout";
import { Breadcrumbs } from "@/modules/core/components/Breadcrumbs";
import { SectionCard, InfoRow } from "@dylan/ui";
import OrderStatusTimeline from "@/modules/checkout/components/OrderStatusTimeline";
import { ReturnRequestModal } from "@/modules/auth/components/profile/ReturnRequestModal";
import {
  FiPackage,
  FiClock,
  FiMapPin,
  FiCreditCard,
  FiAlertTriangle,
  FiChevronLeft,
  FiXCircle,
  FiRotateCcw
} from "react-icons/fi";

const OrderDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Action states
  const [actionLoading, setActionLoading] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await axiosClient.get(`/orders/${id}`);
        setOrder(response.data.data || response.data.order || response.data);
      } catch (err: any) {
        console.error("Failed to load order:", err);
        setError(err.response?.data?.message || "Order not found or you don't have access.");
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOrderDetails();
    }
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm("Are you sure you want to cancel this order?")) return;

    setActionLoading(true);
    try {
      await axiosClient.put(`/orders/${id}/cancel`, {
        reason: "Customer requested cancellation via Profile dashboard",
      });
      toast.success("Order cancelled successfully");

      // Refresh order data
      const response = await axiosClient.get(`/orders/${id}`);
      setOrder(response.data.data || response.data.order || response.data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to cancel order");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Delivered":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Shipped":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "Processing":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Cancelled":
      case "Returned":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  if (loading) {
    return (
      <Layout showSurface={false}>
        <div className="min-h-screen bg-gray-50 pt-[110px] pb-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="h-6 w-48 bg-gray-200 rounded animate-pulse" />
            <div className="h-40 w-full bg-white rounded-2xl border border-gray-100 animate-pulse shadow-sm" />
            <div className="h-64 w-full bg-white rounded-2xl border border-gray-100 animate-pulse shadow-sm" />
          </div>
        </div>
      </Layout>
    );
  }

  if (error || !order) {
    return (
      <Layout showSurface={false}>
        <div className="min-h-screen bg-gray-50 pt-[110px] pb-12 flex items-center justify-center">
          <div className="max-w-md w-full px-4 text-center">
            <div className="w-20 h-20 mx-auto bg-rose-50 rounded-full flex items-center justify-center mb-6">
              <FiAlertTriangle className="text-rose-500 text-3xl" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Not Found</h2>
            <p className="text-gray-500 mb-8">{error}</p>
            <button
              onClick={() => navigate("/profile?tab=orders")}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 shadow-sm transition-colors"
            >
              <FiChevronLeft /> Return to Orders
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const isCancellable = order.status === "Pending" || order.status === "Processing";
  // Assuming ReturnRequestModal might be triggered if status is Delivered
  const isReturnable = order.status === "Delivered";


  return (
    <Layout showSurface={false}>
      <div className="min-h-screen bg-gray-50 pt-[110px] pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">

          <Breadcrumbs
            items={[
              { label: "Account", href: "/profile" },
              { label: "Order History", href: "/profile?tab=orders" },
              { label: `Order #${order.orderNumber || order._id.slice(-6)}` },
            ]}
          />

          {/* Header Card */}
          <SectionCard
            title={`Order #${order.orderNumber || order._id.slice(-6)}`}
            icon={<FiPackage />}
            className="relative"
          >
            <div className="absolute top-6 right-6 sm:top-8 sm:right-8">
              <span className={`px-4 py-1.5 rounded-full text-sm font-bold border tracking-wide uppercase ${getStatusColor(order.status)}`}>
                {order.status}
              </span>
            </div>
            <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mt-2">
              <div className="flex items-center gap-2 text-gray-600">
                <FiClock />
                <span>
                  Placed on{" "}
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              {/* Action Hub */}
              <div className="flex flex-wrap gap-3 w-full md:w-auto mt-4 md:mt-0">
                {isCancellable && (
                  <button
                    onClick={handleCancelOrder}
                    disabled={actionLoading}
                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-white border border-rose-200 text-rose-600 rounded-xl font-semibold hover:bg-rose-50 transition-colors disabled:opacity-50"
                  >
                    <FiXCircle /> {actionLoading ? "Cancelling..." : "Cancel Order"}
                  </button>
                )}

                {isReturnable && (
                  <button
                    onClick={() => setShowReturnModal(true)}
                    disabled={actionLoading}
                    className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 bg-white border border-indigo-200 text-indigo-600 rounded-xl font-semibold hover:bg-indigo-50 transition-colors disabled:opacity-50"
                  >
                    <FiRotateCcw /> Request Return
                  </button>
                )}
              </div>
            </div>
          </SectionCard>

          {/* Tracking Timeline */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
              <FiPackage className="text-indigo-600" /> Package Tracking
            </h3>
            <div className="max-w-3xl mx-auto">
              <OrderStatusTimeline
                currentStatus={order.status}
                statusHistory={order.statusHistory || []}
                isCancelled={order.status === 'Cancelled'}
              />
            </div>
          </div>

          {/* Items Breakdown */}
          <SectionCard title="Items ordered" icon={<FiPackage />} delay={0.1}>
            <div className="space-y-4">
              {order.items?.map((item: any, index: number) => (
                <div key={index} className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                  <div className="w-20 h-20 flex-shrink-0 bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <img
                      src={item.variant?.image || item.productImage || "https://placehold.co/400x400/e2e8f0/475569?text=No+Image"}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900">{item.productName}</h4>
                    {item.variant?.name && (
                      <p className="text-sm text-gray-500 mt-0.5">Variant: {item.variant.name}</p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      <p className="font-bold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Totals Summary */}
              <div className="mt-6 pt-6 border-t border-gray-100 space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal?.toFixed(2) || order.total?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Shipping</span>
                  <span>{order.shippingCost ? `₹${order.shippingCost.toFixed(2)}` : 'Free'}</span>
                </div>
                {order.tax > 0 && (
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Tax</span>
                    <span>₹{order.tax?.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-lg text-gray-900 pt-3 border-t border-gray-100">
                  <span>Total</span>
                  <span>₹{order.total?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </SectionCard>

          {/* Shipping & Payment Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SectionCard title="Shipping Details" icon={<FiMapPin />} delay={0.2} className="h-full">
              {order.shippingAddress ? (
                <div className="space-y-3">
                  <p className="font-semibold text-gray-900">{order.shippingAddress.name}</p>
                  <p className="text-gray-600 text-sm">{order.shippingAddress.street}</p>
                  <p className="text-gray-600 text-sm">
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                  </p>
                  <p className="text-gray-600 text-sm">{order.shippingAddress.country}</p>
                  {order.shippingAddress.phone && (
                    <p className="text-gray-600 text-sm mt-2 flex items-center gap-2">
                      <span className="font-medium">Phone:</span> {order.shippingAddress.phone}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 italic">No shipping details available.</p>
              )}
            </SectionCard>

            <SectionCard title="Payment Method" icon={<FiCreditCard />} delay={0.3} className="h-full">
              <div className="space-y-4">
                <InfoRow
                  icon={<FiCreditCard className="text-gray-400" />}
                  label="Method"
                  value={order.paymentInfo?.method || "N/A"}
                />
                <InfoRow
                  icon={<FiClock className="text-gray-400" />}
                  label="Status"
                  value={
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${order.paymentInfo?.status === 'Paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}>
                      {order.paymentInfo?.status || "Unknown"}
                    </span>
                  }
                />
              </div>
            </SectionCard>
          </div>

        </div>
      </div>

      {/* Return Request Modal */}
      {id && (
        <ReturnRequestModal
          open={showReturnModal}
          onClose={() => setShowReturnModal(false)}
          orderId={id}
          onSuccess={async () => {
            toast.success("Return request submitted successfully!");
            const response = await axiosClient.get(`/orders/${id}`);
            setOrder(response.data.data || response.data.order || response.data);
          }}
        />
      )}
    </Layout>
  );
};

export default OrderDetailsPage;
