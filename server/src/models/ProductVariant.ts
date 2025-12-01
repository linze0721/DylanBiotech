// src/models/ProductVariant.ts
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProductVariant extends Document {
  _id: Types.ObjectId;
  product: Types.ObjectId; // ref to Product
  name: string; // e.g., "100ml - Ocean Breeze"
  sku: string; // Stock Keeping Unit (unique)
  price: number;
  originalPrice?: number; // Optional - price before discount
  discountPercentage?: number; // Optional - discount percentage (0-100)
  stock: number;
  attributes: Record<string, string>; // e.g., { size: "100ml", scent: "Ocean" }
  image?: string; // optional variant-specific image
  isActive: boolean;
}

const variantSchema = new Schema<IProductVariant>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  sku: { type: String, required: true, unique: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 }, // Optional - price before discount
  discountPercentage: { type: Number, min: 0, max: 100 }, // Optional - discount % (0-100)
  stock: { type: Number, required: true, min: 0, default: 0 },
  attributes: { type: Schema.Types.Mixed, default: {} },
  image: String,
  isActive: { type: Boolean, default: true }
});

variantSchema.index({ product: 1, isActive: 1 });
// variantSchema.index({ sku: 1 });

export default mongoose.model<IProductVariant>('ProductVariant', variantSchema);