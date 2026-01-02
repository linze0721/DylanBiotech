import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IInventoryLog extends Document {
    product: Types.ObjectId;
    variantSku?: string;
    previousStock: number;
    newStock: number;
    changeAmount: number;
    reason: string;
    adminId?: Types.ObjectId;
    createdAt: Date;
}

const inventoryLogSchema = new Schema<IInventoryLog>({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantSku: { type: String }, // Optional, if change is for a specific variant
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    changeAmount: { type: Number, required: true }, // e.g., +10 or -5
    reason: { type: String, required: true }, // e.g., "Manual Adjustment", "Order Placed", "Restock"
    adminId: { type: Schema.Types.ObjectId, ref: 'User' } // Optional, if made by an admin
}, {
    timestamps: { createdAt: true, updatedAt: false } // We only need createdAt for logs
});

// Index for quick lookup of a product's history
inventoryLogSchema.index({ product: 1, createdAt: -1 });

export default mongoose.model<IInventoryLog>('InventoryLog', inventoryLogSchema);
