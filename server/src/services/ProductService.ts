// src/services/productService.ts
import ProductModel, { IProduct } from '../models/ProductModel';
import ProductVariantModel, { IProductVariant } from '../models/ProductVariant';
import InventoryLogModel from '../models/InventoryLog';
import { ApiError } from '../utils/apiError';

// Helper: Escape regex special characters
const escapeRegExp = (string: string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Create Product
export const createProduct = async (data: Partial<IProduct>): Promise<IProduct> => {
  // Check for duplicate product (same name, brand, mainCategory, subCategory, childCategory)
  if (data.name && data.brand && data.mainCategory) {
    const query: any = {
      name: { $regex: new RegExp(`^${escapeRegExp(data.name)}$`, 'i') },
      brand: { $regex: new RegExp(`^${escapeRegExp(data.brand)}$`, 'i') },
      mainCategory: data.mainCategory,
      subCategory: data.subCategory || null,
      childCategory: data.childCategory || null
    };

    const existingProduct = await ProductModel.findOne(query);

    if (existingProduct) {
      throw new ApiError(400, 'Product with this name and brand already exists in this category');
    }
  }

  const product = new ProductModel(data);
  return await product.save();
};

// Get Product by ID (with variants & categories)
export const getProductById = async (id: string): Promise<IProduct> => {
  const product = await ProductModel.findById(id)
    .populate('mainCategory', 'name slug')
    .populate('subCategory', 'name slug')
    .populate('childCategory', 'name slug')
    .populate('tagCategories', 'name slug color icon')
    .lean();

  if (!product) throw new ApiError(404, 'Product not found');

  return product;
};

// List Products (public, with filters & pagination)
export const listProducts = async (
  filters: Record<string, any> = {},
  page = 1,
  limit = 10,
  isAdmin = false // Admin can see all products including inactive
) => {
  const skip = (page - 1) * limit;
  const query: any = {};

  // Only filter by isActive for non-admin users
  if (!isAdmin) {
    query.isActive = true;
  }

  // Category filter
  if (filters.category) {
    query.$or = [
      { mainCategory: filters.category },
      { subCategory: filters.category },
      { childCategory: filters.category }
    ];
    delete filters.category;
  }

  // Tag category filter by name (e.g., "Crazy Deals")
  if (filters.tagCategory) {
    const TagCategoryModel = require('../models/TagCategory').default;
    const tagCat = await TagCategoryModel.findOne({ name: filters.tagCategory });
    if (tagCat) {
      // Check if tagCategories array contains this tag's ID
      query.tagCategories = { $in: [tagCat._id] };
    } else {
      // If tag doesn't exist, return no products
      query._id = { $in: [] }; // This will match no documents
    }
    delete filters.tagCategory;
  }

  // Low Stock filter
  if (filters.lowStock === 'true' || filters.lowStock === true) {
    query.$expr = {
      $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 10] }]
    };
    delete filters.lowStock;
  }

  // Search functionality - combine with category if both exist
  if (filters.search) {
    const searchConditions = [
      { name: { $regex: filters.search, $options: 'i' } },
      { brand: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
    ];

    if (query.$or) {
      // If category filter exists, combine with search using $and
      query.$and = [
        { $or: query.$or },
        { $or: searchConditions }
      ];
      delete query.$or;
    } else {
      query.$or = searchConditions;
    }
    delete filters.search;
  }

  // Size Filter
  if (filters.size) {
    query['variants.specifications.Size'] = filters.size;
    delete filters.size;
  }

  // Color Filter
  if (filters.color) {
    query['variants.specifications.Color'] = filters.color;
    delete filters.color;
  }

  Object.assign(query, filters);

  const products = await ProductModel.find(query)
    .populate('mainCategory', 'name slug')
    .populate('subCategory', 'name slug')
    .populate('childCategory', 'name slug')
    .populate('tagCategories', 'name color icon')
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 })
    .lean();

  const total = await ProductModel.countDocuments(query);

  return {
    products, // Return products directly as DB has correct prices
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};

// Update Product
export const updateProduct = async (
  id: string,
  data: Partial<IProduct>,
  adminId?: string // Optional admin ID for logging
): Promise<IProduct> => {
  // Check for duplicates if any identifying field is changing
  if (data.name || data.brand || data.mainCategory || data.subCategory !== undefined || data.childCategory !== undefined) {
    const productToUpdate = await ProductModel.findById(id);
    if (!productToUpdate) throw new ApiError(404, 'Product not found');

    const newName = data.name || productToUpdate.name;
    const newBrand = data.brand || productToUpdate.brand;
    const newMainCategory = data.mainCategory || productToUpdate.mainCategory;

    // Handle subCategory carefully. It can be set to null.
    let newSubCategory = productToUpdate.subCategory;
    if (data.subCategory !== undefined) {
      newSubCategory = data.subCategory;
    }

    // Handle childCategory carefully. It can be set to null.
    let newChildCategory = productToUpdate.childCategory;
    if (data.childCategory !== undefined) {
      newChildCategory = data.childCategory;
    }

    const query: any = {
      _id: { $ne: id },
      name: { $regex: new RegExp(`^${escapeRegExp(newName)}$`, 'i') },
      brand: { $regex: new RegExp(`^${escapeRegExp(newBrand)}$`, 'i') },
      mainCategory: newMainCategory,
      subCategory: newSubCategory || null,
      childCategory: newChildCategory || null
    };

    const existingProduct = await ProductModel.findOne(query);

    if (existingProduct) {
      throw new ApiError(400, 'Product with this name and brand already exists in this category');
    }
  }

  // Fetch original product for stock comparison
  const originalProduct = await ProductModel.findById(id);
  if (!originalProduct) throw new ApiError(404, 'Product not found');

  const product = await ProductModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();

  if (!product) throw new ApiError(404, 'Product not found');

  // Check for stock changes and log
  if (data.stock !== undefined && data.stock !== originalProduct.stock) {
    const changeAmount = data.stock - originalProduct.stock;
    await InventoryLogModel.create({
      product: id,
      previousStock: originalProduct.stock,
      newStock: data.stock,
      changeAmount,
      reason: 'Manual Adjustment',
      adminId: adminId || null,
      createdAt: new Date()
    });
  }

  return product;
};


// Delete Product
export const deleteProduct = async (id: string): Promise<void> => {
  const product = await ProductModel.findByIdAndDelete(id);
  if (!product) throw new ApiError(404, 'Product not found');
};

// === Variants ===

export const createVariant = async (data: Partial<IProductVariant>): Promise<IProductVariant> => {
  // Check for duplicate SKU
  if (data.sku) {
    const existingVariant = await ProductVariantModel.findOne({ sku: data.sku });
    if (existingVariant) {
      throw new ApiError(400, 'Variant with this SKU already exists');
    }
  }
  const variant = new ProductVariantModel(data);
  return await variant.save();
};

export const updateVariant = async (
  id: string,
  data: Partial<IProductVariant>
): Promise<IProductVariant> => {
  // Check for duplicate SKU if updating SKU
  if (data.sku) {
    const existingVariant = await ProductVariantModel.findOne({
      sku: data.sku,
      _id: { $ne: id }
    });
    if (existingVariant) {
      throw new ApiError(400, 'Variant with this SKU already exists');
    }
  }

  const variant = await ProductVariantModel.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();

  if (!variant) throw new ApiError(404, 'Variant not found');
  return variant;
};

export const getVariantsByProduct = async (productId: string) => {
  // Return variants directly from DB - prices are already calculated and stored
  const variants = await ProductVariantModel.find({ product: productId, isActive: true }).lean();
  return variants;
};

// === Bulk Operations ===

export const bulkProductOperations = async (
  ids: string[],
  action: 'delete' | 'activate' | 'deactivate',
  adminId?: string
) => {
  if (!ids || ids.length === 0) {
    throw new ApiError(400, 'No product IDs provided');
  }

  if (action === 'delete') {
    const result = await ProductModel.deleteMany({ _id: { $in: ids } });
    return { count: result.deletedCount, message: `Successfully deleted ${result.deletedCount} products` };
  } else if (action === 'activate') {
    const result = await ProductModel.updateMany({ _id: { $in: ids } }, { isActive: true });
    return { count: result.modifiedCount, message: `Successfully activated ${result.modifiedCount} products` };
  } else if (action === 'deactivate') {
    const result = await ProductModel.updateMany({ _id: { $in: ids } }, { isActive: false });
    return { count: result.modifiedCount, message: `Successfully deactivated ${result.modifiedCount} products` };
  }

  throw new ApiError(400, 'Invalid action');
};

// === Cart Validation ===

export const validateCartItems = async (items: { productId: string; variantId?: string; quantity: number }[]) => {
  const validatedItems = [];

  for (const item of items) {
    const product = await ProductModel.findById(item.productId);

    // If product doesn't exist or is not active, skip it (effectively removing from cart)
    if (!product || !product.isActive) {
      continue;
    }

    let price = product.price;
    let stock = product.stock;
    let variantInfo = undefined;

    // Handle Variant
    if (item.variantId) {
      const variant = await ProductVariantModel.findOne({ _id: item.variantId, product: item.productId, isActive: true });

      // If variant requested but not found/inactive, skip item
      if (!variant) {
        continue;
      }

      price = variant.price;
      stock = variant.stock;
      variantInfo = {
        _id: variant._id,
        name: variant.name,
        image: variant.image
      };
    }

    // Add validated item with current DB details
    validatedItems.push({
      product: {
        _id: product._id,
        name: product.name,
        price: product.price, // Base price
        image: product.image
      },
      variant: variantInfo,
      quantity: item.quantity, // Keep requested quantity (could optionally cap at stock)
      price: price, // Current effective price
      stock: stock  // Current stock level
    });
  }

  return validatedItems;
};