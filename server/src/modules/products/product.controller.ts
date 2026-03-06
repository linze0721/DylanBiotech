
// src/controllers/productController.ts
import { Request, Response } from 'express';
import { ProductService } from './product.service';
import { uploadToCloudinary } from '../upload/services/upload.service';
import { UserRole } from '../users/models/user.model';
import logger from '../core/utils/logger';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { AppError } from '../core/errors/AppError';

const productService = new ProductService();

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
export const createProduct = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const productData = { ...req.body };

  // Parse tagCategories if it's a JSON string
  if (typeof productData.tagCategories === 'string') {
    try {
      productData.tagCategories = JSON.parse(productData.tagCategories);
    } catch (error: unknown) {
      logger.error(`Failed to parse tagCategories: ${error instanceof Error ? error.message : error}`);
      productData.tagCategories = [];
    }
  }

  // Parse seo if it's a JSON string
  if (typeof productData.seo === 'string') {
    try {
      productData.seo = JSON.parse(productData.seo);
    } catch (error: unknown) {
      logger.error(`Failed to parse seo: ${error instanceof Error ? error.message : error}`);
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

  if (files?.images && files.images.length > 0) {
    const uploadedImages = await uploadFilesToCloudinary(files.images, 'products');
    imageUrls.push(...uploadedImages);
  }

  if (req.body.images && typeof req.body.images === 'string') {
    try {
      const urlImages = JSON.parse(req.body.images);
      if (Array.isArray(urlImages)) {
        imageUrls.push(...urlImages);
      } else {
        imageUrls.push(urlImages);
      }
    } catch {
      imageUrls.push(req.body.images);
    }
  }

  if (imageUrls.length > 0) {
    productData.images = imageUrls;
  }

  const product = await productService.createProduct(productData);
  res.status(201).json(ApiResponse.created("Product created successfully", product));
});

// 🌐 LIST Products (Public/Admin)
export const listProducts = catchAsync(async (req: Request, res: Response) => {
  const page = Number((req.query.page as string)) || 1;
  const limit = Number((req.query.limit as string)) || 10;
  const { page: _p, limit: _l, ...filters } = req.query;

  const result = await productService.listProducts(
    filters,
    page,
    limit,
    (req as any).user?.role === UserRole.ADMIN
  );

  res.json(ApiResponse.success("Products retrieved successfully", result));
});

// 🌐 GET Single Product (Public)
export const getProduct = catchAsync(async (req: Request, res: Response) => {
  const product = await productService.getProductById(req.params.id as string);
  res.json(ApiResponse.success("Product retrieved successfully", { product }));
});

// 🌐 GET Product Recommendations (Public)
export const getProductRecommendations = catchAsync(async (req: Request, res: Response) => {
  const recommendations = await productService.getProductRecommendations(req.params.id as string);
  res.json(ApiResponse.success("Product recommendations retrieved successfully", recommendations));
});

// 🔐 UPDATE Product (Admin only)
export const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const productData = { ...req.body };

  if (typeof productData.tagCategories === 'string') {
    try {
      productData.tagCategories = JSON.parse(productData.tagCategories);
    } catch (error: unknown) {
      logger.error(`Failed to parse tagCategories: ${error instanceof Error ? error.message : error}`);
      productData.tagCategories = [];
    }
  }

  if (typeof productData.seo === 'string') {
    try {
      productData.seo = JSON.parse(productData.seo);
    } catch (error: unknown) {
      logger.error(`Failed to parse seo: ${error instanceof Error ? error.message : error}`);
      delete productData.seo;
    }
  }

  if (files?.image && files.image[0]) {
    const result = await uploadToCloudinary(files.image[0].buffer, 'products');
    productData.image = result.secure_url;
  }

  if (files?.images && files.images.length > 0) {
    const additionalImages = await uploadFilesToCloudinary(files.images, 'products');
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

  const product = await productService.updateProduct(req.params.id as string, productData, (req as any).user?._id);
  res.json(ApiResponse.success("Product updated successfully", { product }));
});

// 🔐 BULK Product Operations (Admin only)
export const bulkProductOperations = catchAsync(async (req: Request, res: Response) => {
  const { ids, action } = req.body;
  const result = await productService.bulkProductOperations(ids, action, (req as any).user?._id);
  res.json(ApiResponse.success("Bulk operation completed", result));
});

// 🔐 DELETE Product (Admin only)
export const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  await productService.deleteProduct(req.params.id as string);
  res.status(204).send();
});

// 🔐 CREATE Variant (Admin only)
export const createVariant = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const variantData = { ...req.body };

  if (typeof variantData.attributes === 'string') {
    try {
      variantData.attributes = JSON.parse(variantData.attributes);
    } catch (error: unknown) {
      logger.error(`Failed to parse attributes: ${error instanceof Error ? error.message : error}`);
      variantData.attributes = {};
    }
  }

  if (files?.image && files.image[0]) {
    const result = await uploadToCloudinary(files.image[0].buffer, 'products/variants');
    variantData.image = result.secure_url;
  }

  const imageUrls: string[] = [];

  if (files?.galleryImages && files.galleryImages.length > 0) {
    const uploadedImages = await uploadFilesToCloudinary(files.galleryImages, 'products/variants');
    imageUrls.push(...uploadedImages);
  }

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

  const variant = await productService.createVariant(variantData, (req as any).user?._id);
  res.status(201).json(ApiResponse.created("Variant created successfully", { variant }));
});

// 🔐 UPDATE Variant (Admin only)
export const updateVariant = catchAsync(async (req: Request, res: Response) => {
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const variantData = { ...req.body };

  if (typeof variantData.attributes === 'string') {
    try {
      variantData.attributes = JSON.parse(variantData.attributes);
    } catch (error: unknown) {
      logger.error(`Failed to parse attributes: ${error instanceof Error ? error.message : error}`);
      variantData.attributes = {};
    }
  }

  if (files?.image && files.image[0]) {
    const result = await uploadToCloudinary(files.image[0].buffer, 'products/variants');
    variantData.image = result.secure_url;
  }

  if (files?.galleryImages && files.galleryImages.length > 0) {
    const additionalImages = await uploadFilesToCloudinary(files.galleryImages, 'products/variants');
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

  const variant = await productService.updateVariant(req.params.id as string, variantData, (req as any).user?._id);
  res.json(ApiResponse.success("Variant updated successfully", { variant }));
});

// 🔐 DELETE Variant (Admin only)
export const deleteVariant = catchAsync(async (req: Request, res: Response) => {
  await productService.deleteVariant(req.params.id as string);
  res.status(204).send();
});

// 🌐 GET Variants by Product ID (Public)
export const getVariants = catchAsync(async (req: Request, res: Response) => {
  const variants = await productService.getVariantsByProduct(req.params.productId as string);
  res.json(ApiResponse.success("Variants retrieved successfully", { variants }));
});

// 🌐 Validate Cart Items (Public)
export const validateCart = catchAsync(async (req: Request, res: Response) => {
  const { items } = req.body;
  if (!items || !Array.isArray(items)) {
    throw new AppError('Items array is required', 400);
  }

  const validatedItems = await productService.validateCartItems(items);
  res.json(ApiResponse.success("Cart validated successfully", { validatedItems }));
});