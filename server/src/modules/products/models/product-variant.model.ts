// src/models/ProductVariant.ts
import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProductVariant extends Document {
  _id: Types.ObjectId;
  product: Types.ObjectId; // ref to Product
  name: string; // e.g., "Purple - M"
  sku: string; // Stock Keeping Unit (unique)
  price: number;
  originalPrice?: number; // Optional - price before discount
  costPrice?: number; // Optional - cost price
  discountPercentage?: number; // Optional - discount percentage (0-100)
  stock: number;
  specifications: Record<string, string>; // Dynamic specs: Color, Size, Material, Pattern, Fit Type, etc.
  image?: string; // optional variant-specific image (main image)
  images?: string[]; // optional image gallery
  tag?: 'Best Seller' | 'Flash Drop' | 'None';
  isActive: boolean;
}

const variantSchema = new Schema<IProductVariant>({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  sku: { type: String, required: true, unique: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 }, // Optional - price before discount
  costPrice: { type: Number, min: 0 }, // Optional - cost price
  discountPercentage: { type: Number, min: 0, max: 100 }, // Optional - discount % (0-100)
  stock: { type: Number, required: true, min: 0, default: 0 },
  specifications: { type: Schema.Types.Mixed, default: {} }, // Dynamic key-value storage
  image: String, // Main image
  images: [{ type: String }], // Image gallery
  tag: { type: String, default: 'None' },
  isActive: { type: Boolean, default: true }
});

variantSchema.index({ product: 1, isActive: 1 });
// variantSchema.index({ sku: 1 });

export default mongoose.model<IProductVariant>('ProductVariant', variantSchema);