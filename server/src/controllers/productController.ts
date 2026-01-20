// src/controllers/productController.ts
import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import * as productService from '../services/ProductService';
import { uploadToCloudinary } from '../middleware/uploadMiddleware';

// Helper: Parse query params safely
const parseNumber = (val: any, fallback: number) => {
  const num = parseInt(val, 10);
  return isNaN(num) ? fallback : num;
};

// Helper: Upload multiple files to Cloudinary
const uploadFilesToCloudinary = async (
  files: Express.Multer.File[],
  folder: string
): Promise<string[]> => {
  const uploadPromises = files.map((file) => uploadToCloudinary(file.buffer, folder));
  const results = await Promise.all(uploadPromises);
  return results.map((result) => result.secure_url);
};

// 🔐 CREATE Product (Admin only)
export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const productData = { ...req.body };

  // Parse tagCategories if it's a JSON string
  if (typeof productData.tagCategories === 'string') {
    try {
      productData.tagCategories = JSON.parse(productData.tagCategories);
    } catch (error) {
      console.error('Failed to parse tagCategories:', error);
      productData.tagCategories = [];
    }
  }

  // Parse seo if it's a JSON string
  if (typeof productData.seo === 'string') {
    try {
      productData.seo = JSON.parse(productData.seo);
    } catch (error) {
      console.error('Failed to parse seo:', error);
      delete productData.seo;
    }
  }

  // Upload main image if provided
  if (files?.image && files.image[0]) {
    const result = await uploadToCloudinary(files.image[0].buffer, 'products');
    productData.image = result.secure_url;
  }

  // Handle additional images - files take priority, then URLs
  const imageUrls: string[] = [];

  // Upload image files if provided
  if (files?.images && files.images.length > 0) {
    const uploadedImages = await uploadFilesToCloudinary(files.images, 'products');
    imageUrls.push(...uploadedImages);
  }

  // Add URL images if provided (for backward compatibility or when files aren't used)
  if (req.body.images && typeof req.body.images === 'string') {
    try {
      const urlImages = JSON.parse(req.body.images);
      if (Array.isArray(urlImages)) {
        imageUrls.push(...urlImages);
      } else {
        imageUrls.push(urlImages);
      }
    } catch {
      // Single URL provided
      imageUrls.push(req.body.images);
    }
  }

  if (imageUrls.length > 0) {
    productData.images = imageUrls;
  }

  const product = await productService.createProduct(productData);
  res.status(201).json({ success: true, product });
});

// 🌐 LIST Products (Public/Admin)
export const listProducts = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  // Pass all other query params as filters
  const { page: _p, limit: _l, ...filters } = req.query;

  const result = await productService.listProducts(
    filters,
    page,
    limit,
    (req as any).user?.role === 'admin'
  );

  res.json({ success: true, ...result });
});

// 🌐 GET Single Product (Public)
export const getProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.getProductById(req.params.id);
  res.json({ success: true, product });
});

// 🔐 UPDATE Product (Admin only)
export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const productData = { ...req.body };

  // DEBUG: Log incoming data
  console.log('📝 Update Product Data:', JSON.stringify({
    originalPrice: productData.originalPrice,
    discountPercentage: productData.discountPercentage,
    name: productData.name
  }, null, 2));


  // Parse tagCategories if it's a JSON string
  if (typeof productData.tagCategories === 'string') {
    try {
      productData.tagCategories = JSON.parse(productData.tagCategories);
    } catch (error) {
      console.error('Failed to parse tagCategories:', error);
      productData.tagCategories = [];
    }
  }

  // Parse seo if it's a JSON string
  if (typeof productData.seo === 'string') {
    try {
      productData.seo = JSON.parse(productData.seo);
    } catch (error) {
      console.error('Failed to parse seo:', error);
      delete productData.seo;
    }
  }

  // Upload main image if provided
  if (files?.image && files.image[0]) {
    const result = await uploadToCloudinary(files.image[0].buffer, 'products');
    productData.image = result.secure_url;
  }

  // Upload additional images if provided
  if (files?.images && files.images.length > 0) {
    const additionalImages = await uploadFilesToCloudinary(files.images, 'products');
    // Merge with existing images if provided in body
    if (req.body.images && typeof req.body.images === 'string') {
      try {
        const existingImages = JSON.parse(req.body.images);
        productData.images = [...existingImages, ...additionalImages];
      } catch {
        productData.images = [req.body.images, ...additionalImages];
      }
    } else {
      productData.images = additionalImages;
    }
  }

  const product = await productService.updateProduct(req.params.id, productData, (req as any).user?._id);
  res.json({ success: true, product });
});

// 🔐 BULK Product Operations (Admin only)
export const bulkProductOperations = asyncHandler(async (req: Request, res: Response) => {
  const { ids, action } = req.body;
  const result = await productService.bulkProductOperations(ids, action, (req as any).user?._id);
  res.json({ success: true, ...result });
});

// 🔐 DELETE Product (Admin only)
export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  await productService.deleteProduct(req.params.id);
  res.status(204).send();
});

// 🔐 CREATE Variant (Admin only)
export const createVariant = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const variantData = { ...req.body };

  // Parse attributes if it's a JSON string
  if (typeof variantData.attributes === 'string') {
    try {
      variantData.attributes = JSON.parse(variantData.attributes);
    } catch (error) {
      console.error('Failed to parse attributes:', error);
      variantData.attributes = {};
    }
  }

  // Upload main variant image if provided
  if (files?.image && files.image[0]) {
    const result = await uploadToCloudinary(files.image[0].buffer, 'products/variants');
    variantData.image = result.secure_url;
  }

  // Handle variant gallery images - files take priority, then URLs
  const imageUrls: string[] = [];

  // Upload gallery image files if provided
  if (files?.galleryImages && files.galleryImages.length > 0) {
    const uploadedImages = await uploadFilesToCloudinary(files.galleryImages, 'products/variants');
    imageUrls.push(...uploadedImages);
  }

  // Add URL images if provided (from imageUrl input or JSON string)
  if (req.body.images && typeof req.body.images === 'string') {
    try {
      const urlImages = JSON.parse(req.body.images);
      if (Array.isArray(urlImages)) {
        imageUrls.push(...urlImages);
      }
    } catch {
      // Not JSON, ignore
    }
  }

  if (imageUrls.length > 0) {
    variantData.images = imageUrls;
  }

  const variant = await productService.createVariant(variantData);
  res.status(201).json({ success: true, variant });
});

// 🔐 UPDATE Variant (Admin only)
export const updateVariant = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const variantData = { ...req.body };

  // Parse attributes if it's a JSON string
  if (typeof variantData.attributes === 'string') {
    try {
      variantData.attributes = JSON.parse(variantData.attributes);
    } catch (error) {
      console.error('Failed to parse attributes:', error);
      variantData.attributes = {};
    }
  }

  // Upload main variant image if provided
  if (files?.image && files.image[0]) {
    const result = await uploadToCloudinary(files.image[0].buffer, 'products/variants');
    variantData.image = result.secure_url;
  }

  // Handle variant gallery images
  if (files?.galleryImages && files.galleryImages.length > 0) {
    const additionalImages = await uploadFilesToCloudinary(files.galleryImages, 'products/variants');
    // Merge with existing images if provided in body
    if (req.body.images && typeof req.body.images === 'string') {
      try {
        const existingImages = JSON.parse(req.body.images);
        variantData.images = [...(Array.isArray(existingImages) ? existingImages : []), ...additionalImages];
      } catch {
        variantData.images = additionalImages;
      }
    } else {
      variantData.images = additionalImages;
    }
  }

  const variant = await productService.updateVariant(req.params.id, variantData);
  res.json({ success: true, variant });
});

// 🌐 GET Variants by Product ID (Public)
export const getVariants = asyncHandler(async (req: Request, res: Response) => {
  const variants = await productService.getVariantsByProduct(req.params.productId);
  res.json({ success: true, variants });
});

// 🌐 Validate Cart Items (Public)
export const validateCart = asyncHandler(async (req: Request, res: Response) => {
  const { items } = req.body;
  if (!items || !Array.isArray(items)) {
    res.status(400);
    throw new Error('Items array is required');
  }

  const validatedItems = await productService.validateCartItems(items);
  res.json({ success: true, validatedItems });
});