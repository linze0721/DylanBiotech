// src/models/AddressModel.ts
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IAddress extends Document {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    name: string;
    phone: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    isDefault: boolean;
    type: 'Home' | 'Work' | 'Other';
    createdAt: Date;
    updatedAt: Date;
}

const addressSchema = new Schema<IAddress>(
    {
        userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        name: { type: String, required: true },
        phone: { type: String, required: true },
        street: { type: String, required: true },
        landmark: { type: String, required: false },
        city: { type: String, required: true },
        state: { type: String, required: true },
        zipCode: { type: String, required: true },
        country: { type: String, required: true, default: 'India' },
        isDefault: { type: Boolean, default: false },
        type: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' }
    },
    {
        timestamps: true
    }
);

// Index for faster queries
addressSchema.index({ userId: 1, isDefault: 1 });

export default mongoose.model<IAddress>('Address', addressSchema);
