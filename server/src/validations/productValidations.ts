// src/validations/productValidations.ts
import { z } from 'zod';

// MongoDB ObjectId validation - Strict
const objectIdSchema = z
  .string()
  .length(24, 'ID must be exactly 24 characters')
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format. Must be a valid MongoDB ObjectId');

// Price validation - Reasonable limits
const priceSchema = z.coerce
  .number()
  .min(0, 'Price must be positive')
  .max(1000000, 'Price cannot exceed $1,000,000')
  .refine((price) => Number.isFinite(price), 'Price must be a finite number')
  .refine((price) => !Number.isNaN(price), 'Price cannot be NaN');

// Stock validation - Reasonable limits
const stockSchema = z.coerce
  .number()
  .int('Stock must be an integer')
  .min(0, 'Stock cannot be negative')
  .max(1000000, 'Stock cannot exceed 1,000,000');

// Rating validation - 0 to 5 with 1 decimal place
const ratingSchema = z.coerce
  .number()
  .min(0, 'Rating must be at least 0')
  .max(5, 'Rating cannot exceed 5')
  .refine((rating) => Number.isFinite(rating), 'Rating must be a finite number')
  .optional();

// URL validation - Enhanced for images
const imageUrlSchema = z
  .string()
  .url('Invalid image URL format')
  .max(2048, 'Image URL is too long (max 2048 characters)')
  .refine(
    (url) => !url || /^https?:\/\//.test(url),
    'Image URL must use http:// or https:// protocol'
  )
  .or(z.literal(''));
// Removed strict extension check to allow Unsplash and other dynamic image URLs

// Product name validation
const productNameSchema = z
  .string()
  .min(1, 'Product name is required')
  .max(200, 'Product name cannot exceed 200 characters')
  .trim()
  .refine((name) => name.length > 0, 'Product name cannot be empty')
  .refine((name) => !name.startsWith(' ') && !name.endsWith(' '), 'Product name cannot start or end with spaces');

// Brand validation
const brandSchema = z
  .string()
  .min(1, 'Brand is required')
  .max(100, 'Brand name cannot exceed 100 characters')
  .trim()
  .refine((brand) => brand.length > 0, 'Brand cannot be empty');

// Description validation
const descriptionSchema = z
  .string()
  .min(10, 'Description must be at least 10 characters')
  .max(5000, 'Description cannot exceed 5000 characters')
  .trim()
  .refine((desc) => desc.length >= 10, 'Description is too short');

// SKU validation
const skuSchema = z
  .string()
  .min(1, 'SKU is required')
  .max(100, 'SKU cannot exceed 100 characters')
  .trim()
  .regex(/^[A-Z0-9-_]+$/, 'SKU can only contain uppercase letters, numbers, hyphens, and underscores')
  .refine((sku) => sku.length > 0, 'SKU cannot be empty');

// Product validations
export const createProductSchema = {
  body: z
    .object({
      name: productNameSchema,
      brand: brandSchema,
      description: descriptionSchema,
      price: priceSchema,
      originalPrice: priceSchema.optional(),
      costPrice: priceSchema.optional(),
      discountPercentage: z.coerce.number().min(0).max(100).optional(),
      mainCategory: objectIdSchema,
      subCategory: objectIdSchema.optional(),
      childCategory: objectIdSchema.optional(),
      tagCategories: z
        .union([
          z.string().transform((str) => {
            try {
              const parsed = JSON.parse(str);
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return [];
            }
          }),
          z.array(objectIdSchema)
        ])
        .pipe(
          z.array(objectIdSchema)
            .max(20, 'Cannot assign more than 20 tag categories')
            .refine((tags) => new Set(tags).size === tags.length, 'Tag categories must be unique')
        )
        .optional()
        .default([]),
      stock: stockSchema.default(0),
      image: imageUrlSchema.optional(), // Optional if file is uploaded
      images: z
        .array(imageUrlSchema)
        .max(10, 'Cannot have more than 10 images')
        .refine((images) => new Set(images).size === images.length, 'Images must be unique')
        .optional(),
      isActive: z.coerce.boolean().optional().default(true),
      featured: z.coerce.boolean().optional().default(false),
      productType: z.enum(['physical', 'digital', 'service']).optional().default('physical'),
      digitalFile: z.string().optional(),
      rating: ratingSchema.optional().default(0),
      reviews: z.coerce
        .number()
        .int('Reviews count must be an integer')
        .min(0, 'Reviews count cannot be negative')
        .max(1000000, 'Reviews count is too large')
        .optional()
        .default(0),
      seo: z
        .union([
          z.string().transform((str) => {
            try {
              const parsed = JSON.parse(str);
              return typeof parsed === 'object' && parsed !== null ? parsed : {};
            } catch {
              return {};
            }
          }),
          z.object({
            metaTitle: z.string().max(200).optional(),
            metaDescription: z.string().max(500).optional(),
            metaKeywords: z.array(z.string().max(100)).max(20).optional()
          })
        ])
        .pipe(
          z.object({
            metaTitle: z.string().max(200).optional(),
            metaDescription: z.string().max(500).optional(),
            metaKeywords: z.array(z.string().max(100)).max(20).optional()
          })
        )
        .optional(),
      specifications: z.object({
        additionalInfo: z.object({
          manufacturer: z.string().max(500).optional(),
          packer: z.string().max(500).optional(),
          importer: z.string().max(500).optional(),
          itemWeight: z.string().max(100).optional(),
          dimensions: z.string().max(100).optional(),
          netQuantity: z.string().max(100).optional(),
          genericName: z.string().max(200).optional()
        }).passthrough().optional(),
        keyFeatures: z.array(z.string().max(500)).max(20).optional()
      }).optional()
    })
    .refine((data) => !data.subCategory || data.subCategory !== data.mainCategory, {
      message: 'Sub category cannot be the same as main category',
      path: ['subCategory'],
    }),
};

export const updateProductSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z
    .object({
      name: productNameSchema.optional(),
      brand: brandSchema.optional(),
      description: descriptionSchema.optional(),
      price: priceSchema.optional(),
      originalPrice: priceSchema.optional(),
      costPrice: priceSchema.optional(),
      discountPercentage: z.coerce.number().min(0).max(100).optional(),
      mainCategory: objectIdSchema.optional(),
      subCategory: objectIdSchema.optional(),
      childCategory: objectIdSchema.optional(),
      tagCategories: z
        .union([
          z.string().transform((str) => {
            try {
              const parsed = JSON.parse(str);
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return [];
            }
          }),
          z.array(objectIdSchema)
        ])
        .pipe(
          z.array(objectIdSchema)
            .max(20, 'Cannot assign more than 20 tag categories')
            .refine((tags) => new Set(tags).size === tags.length, 'Tag categories must be unique')
        )
        .optional(),
      stock: stockSchema.optional(),
      image: imageUrlSchema.optional(),
      images: z
        .array(imageUrlSchema)
        .max(10, 'Cannot have more than 10 images')
        .refine((images) => new Set(images).size === images.length, 'Images must be unique')
        .optional(),
      isActive: z.coerce.boolean().optional(),
      featured: z.coerce.boolean().optional(),
      productType: z.enum(['physical', 'digital', 'service']).optional(),
      digitalFile: z.string().optional(),
      rating: ratingSchema,
      reviews: z.coerce
        .number()
        .int('Reviews count must be an integer')
        .min(0, 'Reviews count cannot be negative')
        .max(1000000, 'Reviews count is too large')
        .optional(),
      seo: z
        .union([
          z.string().transform((str) => {
            try {
              const parsed = JSON.parse(str);
              return typeof parsed === 'object' && parsed !== null ? parsed : {};
            } catch {
              return {};
            }
          }),
          z.object({
            metaTitle: z.string().max(200).optional(),
            metaDescription: z.string().max(500).optional(),
            metaKeywords: z.array(z.string().max(100)).max(20).optional()
          })
        ])
        .pipe(
          z.object({
            metaTitle: z.string().max(200).optional(),
            metaDescription: z.string().max(500).optional(),
            metaKeywords: z.array(z.string().max(100)).max(20).optional()
          })
        )
        .optional(),
      specifications: z.object({
        additionalInfo: z.object({
          manufacturer: z.string().max(500).optional(),
          packer: z.string().max(500).optional(),
          importer: z.string().max(500).optional(),
          itemWeight: z.string().max(100).optional(),
          dimensions: z.string().max(100).optional(),
          netQuantity: z.string().max(100).optional(),
          genericName: z.string().max(200).optional()
        }).passthrough().optional(),
        keyFeatures: z.array(z.string().max(500)).max(20).optional()
      }).optional()
    })
    .refine((data) => !data.subCategory || !data.mainCategory || data.subCategory !== data.mainCategory, {
      message: 'Sub category cannot be the same as main category',
      path: ['subCategory'],
    }),
};

export const getProductSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const deleteProductSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
};

export const listProductsSchema = {
  query: z.object({
    page: z
      .string()
      .regex(/^\d+$/)
      .transform(Number)
      .refine((n) => n > 0, 'Page must be greater than 0')
      .optional()
      .default(() => 1),
    limit: z
      .string()
      .regex(/^\d+$/)
      .transform(Number)
      .refine((n) => n >= 1 && n <= 100, 'Limit must be between 1 and 100')
      .optional()
      .default(() => 10),
    category: objectIdSchema.optional(),
    brand: z.string().max(100).optional(),
    featured: z
      .string()
      .transform((val) => val === 'true')
      .optional(),
  }),
};

export const createVariantSchema = {
  body: z.object({
    product: objectIdSchema,
    name: z
      .string()
      .min(1, 'Variant name is required')
      .max(200, 'Variant name cannot exceed 200 characters')
      .trim(),
    price: priceSchema,
    originalPrice: priceSchema.optional(),
    costPrice: priceSchema.optional(),
    discountPercentage: z.coerce.number().min(0).max(100).optional(),
    stock: stockSchema.default(0),
    sku: z
      .string()
      .max(100)
      .optional(),
    specifications: z
      .union([
        z.string().transform((str) => {
          try {
            const parsed = JSON.parse(str);
            return typeof parsed === 'object' && parsed !== null ? parsed : {};
          } catch {
            return {};
          }
        }),
        z.record(z.string(), z.string().max(200, 'Specification value cannot exceed 200 characters'))
      ])
      .pipe(
        z.record(z.string(), z.string().max(200, 'Specification value cannot exceed 200 characters'))
          .refine((specs) => Object.keys(specs).length <= 30, 'Cannot have more than 30 specifications')
          .refine((specs) => Object.keys(specs).every((key) => key.length <= 50), 'Specification keys cannot exceed 50 characters')
      )
      .optional()
      .default({}),
    image: imageUrlSchema.optional(),
    images: z
      .union([
        z.string().transform((str) => {
          try {
            const parsed = JSON.parse(str);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        }),
        z.array(imageUrlSchema)
      ])
      .pipe(
        z.array(imageUrlSchema)
          .max(10, 'Cannot have more than 10 images per variant')
          .refine((images) => new Set(images).size === images.length, 'Images must be unique')
      )
      .optional()
      .default([]),
    tag: z.string().max(50).optional().default('None'),
    isActive: z.coerce.boolean().optional().default(true)
  }),
};

export const getVariantsSchema = {
  params: z.object({
    productId: objectIdSchema,
  }),
};

export const updateVariantSchema = {
  params: z.object({
    id: objectIdSchema,
  }),
  body: z.object({
    name: z
      .string()
      .min(1, 'Variant name is required')
      .max(200, 'Variant name cannot exceed 200 characters')
      .trim()
      .optional(),
    price: priceSchema.optional(),
    originalPrice: priceSchema.optional(),
    costPrice: priceSchema.optional(),
    discountPercentage: z.coerce.number().min(0).max(100).optional(),
    stock: stockSchema.optional(),
    sku: z
      .string()
      .max(100)
      .optional(),
    specifications: z
      .union([
        z.string().transform((str) => {
          try {
            const parsed = JSON.parse(str);
            return typeof parsed === 'object' && parsed !== null ? parsed : {};
          } catch {
            return {};
          }
        }),
        z.record(z.string(), z.string().max(200, 'Specification value cannot exceed 200 characters'))
      ])
      .pipe(
        z.record(z.string(), z.string().max(200, 'Specification value cannot exceed 200 characters'))
          .refine((specs) => Object.keys(specs).length <= 30, 'Cannot have more than 30 specifications')
          .refine((specs) => Object.keys(specs).every((key) => key.length <= 50), 'Specification keys cannot exceed 50 characters')
      )
      .optional(),
    image: imageUrlSchema.optional(),
    images: z
      .union([
        z.string().transform((str) => {
          try {
            const parsed = JSON.parse(str);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        }),
        z.array(imageUrlSchema)
      ])
      .pipe(
        z.array(imageUrlSchema)
          .max(10, 'Cannot have more than 10 images per variant')
          .refine((images) => new Set(images).size === images.length, 'Images must be unique')
      )
      .optional(),
    tag: z.string().max(50).optional(),
    isActive: z.coerce.boolean().optional(),

  }),
};

