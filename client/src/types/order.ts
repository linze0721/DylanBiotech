// src/types/order.ts

export enum OrderStatus {
    PENDING = 'Pending',
    CONFIRMED = 'Confirmed',
    PROCESSING = 'Processing',
    SHIPPED = 'Shipped',
    DELIVERED = 'Delivered',
    CANCELLED = 'Cancelled'
}

export enum PaymentMethod {
    COD = 'COD',
    ONLINE = 'Online',
    CARD = 'Card',
    UPI = 'UPI',
    WALLET = 'Wallet'
}

export enum PaymentStatus {
    PENDING = 'Pending',
    PAID = 'Paid',
    FAILED = 'Failed',
    REFUNDED = 'Refunded'
}

export interface OrderItem {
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

export interface ShippingAddress {
    name: string;
    phone: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}

export interface PaymentInfo {
    method: PaymentMethod;
    status: PaymentStatus;
    transactionId?: string;
    paidAt?: Date;
}

export interface StatusHistoryItem {
    status: OrderStatus;
    timestamp: Date;
    note?: string;
}

export interface TrackingInfo {
    carrier: string;
    trackingNumber: string;
    trackingUrl?: string;
    shippedAt?: Date;
}

export interface Order {
    _id: string;
    userId: string;
    orderNumber: string;
    items: OrderItem[];
    shippingAddress: ShippingAddress;

    // Pricing
    subtotal: number;
    tax: number;
    taxRate: number;
    shippingCost: number;
    discount: number;
    coupon?: {
        code: string;
        discountAmount: number;
    };
    total: number;

    // Payment
    paymentInfo: PaymentInfo;

    // Tracking
    status: OrderStatus;
    statusHistory: StatusHistoryItem[];
    trackingNumber?: string;
    trackingInfo?: TrackingInfo;
    estimatedDelivery?: Date;
    deliveredAt?: Date;

    // Cancellation
    isCancelled: boolean;
    cancelledAt?: Date;
    cancellationReason?: string;

    // Returns
    returnInfo?: {
        status: string;
        reason?: string;
        requestedAt?: string;
        processedAt?: string;
        adminNote?: string;
    };

    // Notes
    orderNotes?: string;

    createdAt: Date;
    updatedAt: Date;
}

export interface CreateOrderRequest {
    items: {
        productId: string;
        variantId?: string;
        quantity: number;
    }[];
    addressId: string;
    paymentMethod: PaymentMethod;
    orderNotes?: string;
}
