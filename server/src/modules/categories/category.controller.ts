
// src/controllers/categoryController.ts
import { Request, Response } from 'express';
import { CategoryService } from './category.service';
import { uploadToCloudinary } from '../upload/services/upload.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { AppError } from '../core/errors/AppError';

const categoryService = new CategoryService();

// 🔐 Create Category (Admin only)
export const createCategory = catchAsync(async (req: Request, res: Response) => {
  const categoryData = { ...req.body };

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'categories');
    categoryData.image = result.secure_url;
  }

  const category = await categoryService.createCategory(categoryData);
  res.status(201).json(ApiResponse.created("Category created successfully", category));
});

// 🌐 Get All Categories (Public/Admin)
export const getAllCategories = catchAsync(async (req: Request, res: Response) => {
  const isMain = (req.query.query as string) === 'true' ? true : (req.query.query as string) === 'false' ? false : undefined;
  const isActive = (req.query.query as string) === 'true' ? true : (req.query.query as string) === 'false' ? false : undefined;
  const all = (req.query.query as string) === 'true' ? true : undefined;

  const categories = await categoryService.getAllCategories(isMain, isActive, all);
  res.json(ApiResponse.success("Categories retrieved successfully", categories));
});

export const listCategories = getAllCategories; // Alias for backward compatibility

// 🌐 Get Category Hierarchy (Public)
export const getCategoryHierarchy = catchAsync(async (req: Request, res: Response) => {
  const hierarchy = await categoryService.getCategoryHierarchy();
  res.json(ApiResponse.success("Category hierarchy retrieved successfully", hierarchy));
});

// 🌐 Get Category by Slug (Public)
export const getCategoryBySlug = catchAsync(async (req: Request, res: Response) => {
  const category = await categoryService.getCategoryBySlug(req.params.slug as string);
  res.json(ApiResponse.success("Category retrieved successfully", category));
});

export const getCategory = getCategoryBySlug; // Alias for backward compatibility with routes

// 🔐 Update Category (Admin only)
export const updateCategory = catchAsync(async (req: Request, res: Response) => {
  const categoryData = { ...req.body };

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'categories');
    categoryData.image = result.secure_url;
  }

  const category = await categoryService.updateCategory(req.params.id as string, categoryData);
  res.json(ApiResponse.success("Category updated successfully", category));
});

// 🔐 Delete Category (Admin only)
export const deleteCategory = catchAsync(async (req: Request, res: Response) => {
  await categoryService.deleteCategory(req.params.id as string);
  res.status(204).send();
});

// 🔐 Get Descendants Count (Admin only)
export const getCategoryDescendantsCount = catchAsync(async (req: Request, res: Response) => {
  const count = await categoryService.getCategoryDescendantsCount(req.params.id as string);
  res.json(ApiResponse.success("Descendants count retrieved", { count }));
});

export const getDescendantsCount = getCategoryDescendantsCount;

// 🔐 Get Descendants List (Admin only?) - Route likely uses this
export const getCategoryDescendants = catchAsync(async (req: Request, res: Response) => {
  const descendants = await categoryService.getCategoryDescendants(req.params.id as string);
  res.json(ApiResponse.success("Descendants retrieved successfully", descendants));
});

// 🔐 Reorder Categories (Admin only)
export const reorderCategories = catchAsync(async (req: Request, res: Response) => {
  const { updates } = req.body; // Expects array of { id, order }

  if (!updates || !Array.isArray(updates)) {
    throw new AppError("Invalid updates format", 400);
  }

  const result = await categoryService.reorderCategories(updates);
  res.json(ApiResponse.success("Categories reordered successfully", result));
});