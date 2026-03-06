import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  isMain: boolean; // true = parent category (Level 0), false = child category (Level 1 or 2)
  parent?: Types.ObjectId; // points to parent category (Level 0 or 1)
  level: number; // 0 = parent, 1 = main, 2 = sub
  order: number; // for custom ordering within same level/parent
  productCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: false,
    maxlength: 500
  },
  image: {
    type: String,
    default: null
  },
  slug: {
    type: String,
    required: [true, 'Slug is required'], // Will be auto-generated in pre-validate hook
    lowercase: true,
    trim: true,
    validate: {
      validator: function (v: string): boolean {
        return Boolean(v && v.length > 0);
      },
      message: 'Slug cannot be empty'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isMain: {
    type: Boolean,
    required: true,
    default: false
  },
  parent: {
    type: Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  level: {
    type: Number,
    required: true,
    default: 0 // 0 = parent, 1 = main, 2 = sub
  },
  order: {
    type: Number,
    default: 0 // for custom ordering within same level/parent
  },
  productCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Auto-generate slug from name
categorySchema.pre('validate', async function (next) {
  const doc = this as ICategory & { isModified: (path: string) => boolean };

  // Generate slug before validation if it's missing or if name has changed
  if (!doc.slug || doc.isModified('name')) {
    if (doc.name && doc.name.trim()) {
      let baseSlug = doc.name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      if (!baseSlug) {
        baseSlug = `category-${Date.now()}`;
      }

      // Check for uniqueness and append suffix if needed
      let slug = baseSlug;
      let counter = 1;

      // Use the model to check for existing slugs
      // Note: 'this.constructor' refers to the Model
      const Model = (this.constructor as any);

      // Loop until we find a unique slug
      // We need to exclude the current document if it's an update
      while (true) {
        const existing = await Model.findOne({
          slug,
          _id: { $ne: doc._id }
        });

        if (!existing) {
          break; // Unique slug found
        }

        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      doc.slug = slug;
    }
  }
  next();
});

// Virtual for URL
categorySchema.virtual('url').get(function () {
  const doc = this as ICategory;
  return `/categories/${doc.slug}`;
});

// Compound index for name + parent (allows duplicate names under different parents)
categorySchema.index({ name: 1, parent: 1 }, { unique: true });

// Index for performance
categorySchema.index({ isMain: 1, isActive: 1 });
categorySchema.index({ parent: 1, isActive: 1 });
categorySchema.index({ level: 1, isActive: 1 });

export default mongoose.model<ICategory>('Category', categorySchema);

/**
 * @swagger
 * components:
 *   schemas:
 *     Category:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: Category ID
 *         name:
 *           type: string
 *           description: Category name
 *         slug:
 *           type: string
 *           description: URL-friendly slug
 *         description:
 *           type: string
 *         image:
 *           type: string
 *           description: Image URL
 *         isActive:
 *           type: boolean
 *         isMain:
 *           type: boolean
 *         parent:
 *           type: string
 *           description: Parent category ID
 *         level:
 *           type: number
 *         order:
 *           type: number
 *         productCount:
 *           type: number
 *         createdAt:
 *           type: string
 *           format: date-time
 */