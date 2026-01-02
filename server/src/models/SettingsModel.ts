import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
    payment: {
        razorpay: {
            enabled: boolean;
            keyId: string;
            keySecret: string;
        };
    };
    tax: {
        rate: number;
        label: string;
    };
    shipping: {
        standardCost: number;
        freeShippingThreshold: number;
    };
}

const settingsSchema = new Schema<ISettings>({
    payment: {
        razorpay: {
            enabled: { type: Boolean, default: false },
            keyId: { type: String, default: '' },
            keySecret: { type: String, default: '' }
        }
    },
    tax: {
        rate: { type: Number, default: 18 },
        label: { type: String, default: 'GST' }
    },
    shipping: {
        standardCost: { type: Number, default: 50 },
        freeShippingThreshold: { type: Number, default: 500 }
    }
}, {
    timestamps: true
});

// Ensure only one settings document exists
export default mongoose.model<ISettings>('Settings', settingsSchema);
