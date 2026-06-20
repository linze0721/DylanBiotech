// src/models/OrderModel.ts
import mongoose, { Schema, Document, Types } from 'mongoose';
import { randomUUID } from 'crypto';

// Order Item Interface
export interface IOrderItem {
    product: Types.ObjectId;
    productName: string;
    productImage: string;
    brand: string;
    variant?: {
        _id: Types.ObjectId;
        name: string;
        image?: string;
    };
    quantity: number;
    price: number; // Price at time of order (snapshot)
}

// Shipping Address Interface (embedded copy for historical record)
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

// Payment Method Enum
export enum PaymentMethod {
    COD = 'COD',
    ONLINE = 'Online',
    CARD = 'Card',
    UPI = 'UPI',
    WALLET = 'Wallet'
}

// Payment Status Enum
export enum PaymentStatus {
    PENDING = 'Pending',
    PAID = 'Paid',
    FAILED = 'Failed',
    REFUNDED = 'Refunded'
}

// Payment Info Interface
export interface IPaymentInfo {
    method: PaymentMethod;
    status: PaymentStatus;
    transactionId?: string;
    paidAt?: Date;
}

// Tracking Info Interface
export interface ITrackingInfo {
    carrier: string;
    trackingNumber: string;
    trackingUrl?: string;
    shippedAt?: Date;
}

// Return (RMA) Status Enum
export enum ReturnStatus {
    NONE = 'None',
    REQUESTED = 'Requested',
    APPROVED = 'Approved',
    REJECTED = 'Rejected',
    COMPLETED = 'Completed'
}

// Return Info Interface
export interface IReturnInfo {
    status: ReturnStatus;
    reason?: string;
    requestedAt?: Date;
    processedAt?: Date;
    adminNote?: string;
    reasonNote?: string;
}

// Order Status Enum
export enum OrderStatus {
    PENDING = 'Pending',
    CONFIRMED = 'Confirmed',
    PROCESSING = 'Processing',
    SHIPPED = 'Shipped',
    DELIVERED = 'Delivered',
    CANCELLED = 'Cancelled'
}

// Main Order Interface
export interface IOrder extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    orderNumber: string; // Unique order number for user reference
    items: IOrderItem[];
    shippingAddress: IShippingAddress;

    // Pricing breakdown (snapshot at order time)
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
    paymentInfo: IPaymentInfo;

    // Order tracking
    status: OrderStatus;
    statusHistory: {
        status: OrderStatus;
        timestamp: Date;
        note?: string;
    }[];

    trackingNumber?: string;
    trackingInfo?: ITrackingInfo;

    // Returns (RMA)
    returnInfo?: IReturnInfo;

    estimatedDelivery?: Date;
    deliveredAt?: Date;

    // Cancellation
    isCancelled: boolean;
    cancelledAt?: Date;
    cancellationReason?: string;

    // Notes
    orderNotes?: string;

    createdAt: Date;
    updatedAt: Date;
}

// Order Item Schema
const orderItemSchema = new Schema({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    productImage: { type: String, default: '' },
    brand: { type: String, default: '' },
    variant: {
        _id: { type: Schema.Types.ObjectId },
        name: { type: String },
        image: { type: String }
    },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 }
});

// Shipping Address Schema
const shippingAddressSchema = new Schema({
    name: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    landmark: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true }
});

// Payment Info Schema
const paymentInfoSchema = new Schema({
    method: {
        type: String,
        enum: Object.values(PaymentMethod),
        required: true
    },
    status: {
        type: String,
        enum: Object.values(PaymentStatus),
        default: PaymentStatus.PENDING
    },
    transactionId: { type: String },
    paidAt: { type: Date }
});

// Tracking Info Schema
const trackingInfoSchema = new Schema({
    carrier: { type: String },
    trackingNumber: { type: String },
    trackingUrl: { type: String },
    shippedAt: { type: Date }
});

// Return Info Schema
const returnInfoSchema = new Schema({
    status: {
        type: String,
        enum: Object.values(ReturnStatus),
        default: ReturnStatus.NONE
    },
    reason: { type: String },
    requestedAt: { type: Date },
    processedAt: { type: Date },
    adminNote: { type: String },
    reasonNote: { type: String }
});

// Main Order Schema
const orderSchema = new Schema<IOrder>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        orderNumber: { type: String, required: false, unique: true },
        items: [orderItemSchema],
        shippingAddress: { type: shippingAddressSchema, required: false },

        // Pricing
        subtotal: { type: Number, required: true, min: 0 },
        tax: { type: Number, required: true, min: 0 },
        taxRate: { type: Number, required: true, default: 0.18 },
        shippingCost: { type: Number, required: true, min: 0 },
        discount: { type: Number, default: 0, min: 0 },
        coupon: {
            code: { type: String },
            discountAmount: { type: Number }
        },
        total: { type: Number, required: true, min: 0 },

        // Payment
        paymentInfo: { type: paymentInfoSchema, required: true },

        // Order tracking
        status: {
            type: String,
            enum: Object.values(OrderStatus),
            default: OrderStatus.PENDING
        },
        statusHistory: [{
            status: { type: String, enum: Object.values(OrderStatus), required: true },
            timestamp: { type: Date, default: Date.now },
            note: { type: String }
        }],

        trackingNumber: { type: String },
        trackingInfo: { type: trackingInfoSchema },

        // Returns (RMA)
        returnInfo: { type: returnInfoSchema, default: {} },

        estimatedDelivery: { type: Date },
        deliveredAt: { type: Date },

        // Cancellation
        isCancelled: { type: Boolean, default: false },
        cancelledAt: { type: Date },
        cancellationReason: { type: String },

        // Notes
        orderNotes: { type: String }
    },
    {
        timestamps: true
    }
);

// Indexes for faster queries
orderSchema.index({ userId: 1, createdAt: -1 });

orderSchema.index({ status: 1 });
orderSchema.index({ 'returnInfo.status': 1 });

// Generate unique order number
const ORDER_NUMBER_MAX_RETRIES = 5;

const generateOrderNumber = (): string => {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const randomStr = randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();

    return `ORD-${dateStr}-${randomStr}`;
};

orderSchema.pre('save', async function (next) {
    if (this.isNew) {
        for (let attempt = 0; attempt < ORDER_NUMBER_MAX_RETRIES; attempt += 1) {
            const orderNumber = generateOrderNumber();
            const existingOrder = await mongoose.models.Order.exists({ orderNumber });

            if (!existingOrder) {
                this.orderNumber = orderNumber;
                break;
            }
        }

        if (!this.orderNumber) {
            return next(new Error('Unable to generate a unique order number'));
        }

        // Initialize status history
        this.statusHistory = [{
            status: this.status,
            timestamp: new Date(),
            note: 'Order created'
        }];
    }
    next();
});

export default mongoose.model<IOrder>('Order', orderSchema);

/**
 * @swagger
 * components:
 *   schemas:
 *     Order:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: Order ID
 *         userId:
 *           type: string
 *           description: User ID
 *         items:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               product:
 *                 type: string
 *               quantity:
 *                 type: number
 *               price:
 *                 type: number
 *         shippingAddress:
 *           type: object
 *           properties:
 *             street:
 *               type: string
 *             city:
 *               type: string
 *             state:
 *               type: string
 *             zipCode:
 *               type: string
 *             country:
 *               type: string
 *         total:
 *           type: number
 *           description: Total amount
 *         status:
 *           type: string
 *           enum: [Pending, Processing, Shipped, Delivered, Cancelled]
 *         paymentInfo:
 *           type: object
 *           properties:
 *             method:
 *               type: string
 *             status:
 *               type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 */
