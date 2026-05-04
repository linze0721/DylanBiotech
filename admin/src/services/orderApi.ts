import { apiFetch } from '../utils/apiFetch';

export const OrderStatus = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    PROCESSING: 'Processing',
    SHIPPED: 'Shipped',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
    REFUNDED: 'Refunded'
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export interface IOrderItem {
    product: string;
    productName: string;
    productImage: string;
    brand: string;
    variant?: {
        _id: string;
        name: string;
        image?: string;
    };
    quantity: number;
    price: number;
}

export interface IShippingAddress {
    name: string;
    phone: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}

export interface IPaymentInfo {
    method: 'COD' | 'Online' | 'Card' | 'UPI' | 'Wallet';
    status: 'Pending' | 'Paid' | 'Failed' | 'Refunded';
    transactionId?: string;
    paidAt?: string;
}

export interface IOrder {
    _id: string;
    userId: {
        _id: string;
        name: string;
        email: string;
    };
    orderNumber: string;
    items: IOrderItem[];
    shippingAddress: IShippingAddress;
    subtotal: number;
    tax: number;
    taxRate: number;
    shippingCost: number;
    total: number;
    paymentInfo: IPaymentInfo;
    status: OrderStatus;
    statusHistory: {
        status: OrderStatus;
        timestamp: string;
        note?: string;
    }[];
    trackingNumber?: string;
    estimatedDelivery?: string;
    deliveredAt?: string;
    isCancelled: boolean;
    cancelledAt?: string;
    cancellationReason?: string;
    orderNotes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface OrdersResponse {
    success: boolean;
    orders: IOrder[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}

export interface OrderResponse {
    success: boolean;
    order: IOrder;
}

/**
 * Get all orders (Admin only)
 */
export async function getAllOrders(params?: {
    page?: number;
    limit?: number;
    status?: string;
}): Promise<OrdersResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);

    const response = await apiFetch<any>(`/orders/admin/all?${queryParams.toString()}`);

    // getAllOrders (Admin) returns { orders, pagination } in data
    return response.data;
}

/**
 * Get order by ID
 */
export async function getOrderById(id: string): Promise<OrderResponse> {
    const response = await apiFetch<any>(`/orders/admin/${id}`);

    // getOrderById (Admin) returns { order } in data
    // OrderResponse expects { success: boolean, order: IOrder } 
    // But apiFetch unwraps JSON.
    // response.data is { order: ... }
    // We need to return { success: true, order: response.data.order } to match interface?
    // OR change interface? OrderResponse interface has success and order.
    // server returns { success, data: { order } }

    return {
        success: true,
        order: response.data.order
    };
}

/**
 * Update order status (Admin only)
 */
export async function updateOrderStatus(
    id: string,
    data: {
        status: OrderStatus;
        trackingNumber?: string;
        note?: string;
    }
): Promise<OrderResponse> {
    const response = await apiFetch<any>(`/orders/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });

    // updateOrderStatus returns { order } in data
    return {
        success: true,
        order: response.data.order
    };
}
