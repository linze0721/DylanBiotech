import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axiosClient from '@/api/axiosClient';
import { FiPackage, FiChevronRight, FiClock, FiShoppingBag } from "react-icons/fi";

export const OrdersTab = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        setError(false);
        const response = await axiosClient.get(`/orders?page=${page}&limit=5`);
        const data = response.data;
        setOrders(data?.orders || []);
        // Assuming pagination structure matches { page, limit, totalPages }
        setTotalPages(data?.pagination?.totalPages || 1);
      } catch (err) {
        console.error("Failed to fetch orders", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [page]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Shipped': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Processing': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Cancelled': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="animate-pulse bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
            <div className="h-3 bg-gray-100 rounded w-1/2 mb-2"></div>
            <div className="h-3 bg-gray-100 rounded w-1/3"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error && !loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-gray-100 shadow-sm min-h-[400px]">
        <div className="w-20 h-20 bg-rose-50 rounded-full flex items-center justify-center mb-6">
          <FiShoppingBag className="text-rose-400 text-3xl" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">Failed to load orders</h3>
        <p className="text-gray-500 max-w-sm mx-auto mb-8">
          There was an issue retrieving your history from the server.
        </p>
        <button 
          onClick={() => { setLoading(true); setPage(1); }}
          className="inline-flex items-center justify-center px-8 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all shadow-sm"
        >
            Retry Request
        </button>
      </div>
    );
  }

  if (orders.length === 0 && !loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-gray-100 shadow-sm min-h-[400px]">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mb-6">
          <FiShoppingBag className="text-indigo-400 text-3xl" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
        <p className="text-gray-500 max-w-sm mx-auto mb-8">
          Your orders will appear here once you make a purchase.
        </p>
        <Link 
          to="/products"
          className="inline-flex items-center justify-center px-8 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200"
        >
            Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        {orders.map((order) => (
          <div 
            key={order._id}
            onClick={() => navigate(`/profile/orders/${order._id}`)}
            className="group block bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
          >
            <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/50 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center">
                  <FiPackage className="text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">
                    {order.orderNumber || `Order #${order._id.slice(-6)}`}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-0.5">
                    <FiClock /> 
                    <span>Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric'
                    })}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1 rounded-full text-xs font-bold border tracking-wide uppercase ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>
            </div>

            <div className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1 w-full">
                <div className="flex -space-x-3 mb-3">
                  {order.items.slice(0, 4).map((item: any, idx: number) => (
                    <div key={idx} className="relative w-12 h-12 rounded-lg border-2 border-white shadow-sm bg-white overflow-hidden z-10">
                      <img 
                        src={item.variant?.image || item.productImage || "https://placehold.co/400x400/e2e8f0/475569?text=No+Image"}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                  {order.items.length > 4 && (
                    <div className="relative w-12 h-12 rounded-lg border-2 border-white shadow-sm bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600 z-0">
                      +{order.items.length - 4}
                    </div>
                  )}
                </div>
                <div className="text-sm text-gray-600">
                  {order.items.map((i: any) => `${i.quantity}x ${i.productName}`).slice(0, 2).join(', ')}
                  {order.items.length > 2 && <span className="text-gray-400"> + {order.items.length - 2} more items</span>}
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-4">
                <div className="text-right">
                  <p className="text-sm text-gray-500 mb-0.5">Order Total</p>
                  <p className="text-xl font-bold text-indigo-600">₹{order.total?.toFixed(2)}</p>
                </div>
                <button 
                  className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 group-hover:text-indigo-600 transition-colors"
                >
                  View Details <FiChevronRight className="transform group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-6 border-t border-gray-100">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            Previous
          </button>
          
          <div className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-50 border border-gray-100 rounded-lg">
            Page {page} of {totalPages}
          </div>

          <button 
            disabled={page === totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};