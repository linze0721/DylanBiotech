import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IProduct extends Document {
  _id: Types.ObjectId;
  name: string;
  brand: string;
  description: string;
  price: number;
  originalPrice?: number; // Optional - price before discount
  discountPercentage?: number; // Optional - discount percentage (0-100)
  mainCategory: Types.ObjectId; // Required — Level 0 (Parent), e.g., Men, Women
  subCategory?: Types.ObjectId; // Optional — Level 1 (Main), e.g., Topwear, Bottomwear
  childCategory?: Types.ObjectId; // Optional — Level 2 (Sub), e.g., T-Shirts, Jeans
  tagCategories: Types.ObjectId[]; // e.g., [Best Seller, New Arrival]
  stock: number;
  lowStockThreshold: number;
  image: string;
  images?: string[]; // optional — for gallery
  costPrice?: number; // Cost price for margin calculation
  variants?: {
    _id: Types.ObjectId;
    name: string;
    price: number;
    costPrice?: number;
    stock: number;
    image?: string;
    specifications?: Record<string, string>;
  }[];
  isActive: boolean;
  featured: boolean;
  productType?: 'physical' | 'digital' | 'service';
  digitalFile?: string;
  rating?: number; // optional
  reviews?: number; // optional
  sizeChart?: string;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string[];
  };
  specifications?: {
    additionalInfo?: {
      manufacturer?: string;
      packer?: string;
      importer?: string;
      itemWeight?: string;
      dimensions?: string;
      netQuantity?: string;
      genericName?: string;
      countryOfOrigin?: string;
      [key: string]: string | undefined;
    };
    keyFeatures?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  brand: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 }, // Optional - price before discount
  discountPercentage: { type: Number, min: 0, max: 100 }, // Optional - discount % (0-100)
  mainCategory: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  subCategory: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  childCategory: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  tagCategories: [{
    type: Schema.Types.ObjectId,
    ref: 'TagCategory',
    default: []
  }],
  stock: { type: Number, required: true, min: 0, default: 0 },
  lowStockThreshold: { type: Number, default: 10 }, // Alert when stock is below this
  costPrice: { type: Number, min: 0 }, // Cost price
  image: { type: String, required: false }, // main image
  images: [{ type: String }], // optional gallery
  variants: [{
    name: { type: String, required: true },
    price: { type: Number, required: true },
    costPrice: { type: Number },
    stock: { type: Number, required: true },
    image: { type: String },
    specifications: {
      type: Map,
      of: String,
      default: {}
    }
  }],
  isActive: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  productType: {
    type: String,
    enum: ['physical', 'digital', 'service'],
    default: 'physical'
  },
  digitalFile: { type: String, required: false }, // path or url to digital file
  rating: { type: Number, min: 0, max: 5, default: 0 },
  reviews: { type: Number, default: 0 },
  sizeChart: { type: String, required: false }, // URL to size chart image
  seo: {
    metaTitle: { type: String, trim: true },
    metaDescription: { type: String, trim: true },
    metaKeywords: [{ type: String, trim: true }]
  },
  specifications: {
    additionalInfo: {
      manufacturer: { type: String, trim: true },
      packer: { type: String, trim: true },
      importer: { type: String, trim: true },
      itemWeight: { type: String, trim: true },
      dimensions: { type: String, trim: true },
      netQuantity: { type: String, trim: true },
      genericName: { type: String, trim: true },
      countryOfOrigin: { type: String, trim: true }
    },
    keyFeatures: [{ type: String, trim: true }]
  }
}, {
  timestamps: true
});

// Indexes for performance
productSchema.index({ mainCategory: 1, isActive: 1 });
productSchema.index({ subCategory: 1, isActive: 1 });
productSchema.index({ childCategory: 1, isActive: 1 });
productSchema.index({ featured: 1, isActive: 1 });
productSchema.index({ tagCategories: 1 });
productSchema.index({ name: 'text', description: 'text', brand: 'text' }); // text search

export default mongoose.model<IProduct>('Product', productSchema);