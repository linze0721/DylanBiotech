// src/services/categoryService.ts
import Category, { ICategory } from '../models/CategoryModel';
import { ApiError } from '../utils/apiError';

export const createCategory = async (data: Partial<ICategory>): Promise<ICategory> => {
  // Determine level and validate parent
  if (data.parent) {
    const parentCat = await Category.findById(data.parent);
    if (!parentCat) throw new ApiError(404, 'Parent category not found');

    // Check max level (Level 2 is the maximum)
    if (parentCat.level >= 2) {
      throw new ApiError(400, 'Cannot create subcategory under Level 2 category');
    }

    data.level = parentCat.level + 1;
    data.isMain = false; // Level 1 and Level 2 are not main
  } else {
    // No parent = Level 0 (Parent category)
    data.isMain = true;
    data.level = 0;
    data.parent = undefined;
  }

  // Check for duplicate name under the same parent
  const existingCategory = await Category.findOne({
    name: data.name,
    parent: data.parent || null
  });

  if (existingCategory) {
    throw new ApiError(400, 'Category with this name already exists under the same parent');
  }

  const category = new Category(data);
  return await category.save();
};

export const getAllCategories = async (isMain?: boolean, isActive?: boolean, all?: boolean) => {
  const query: any = {};
  // If 'all' is true, don't filter by isActive (return all)
  // Otherwise, if isActive is not provided, default to true (active only) for backward compatibility
  if (all) {
    // Don't add isActive filter - return all categories
  } else if (isActive !== undefined) {
    query.isActive = isActive;
  } else {
    query.isActive = true;
  }
  if (isMain !== undefined) query.isMain = isMain;

  return await Category.find(query).sort({ order: 1, createdAt: 1 }).lean(); // Sort by order, then creation date
};

export const getCategoryBySlug = async (slug: string) => {
  const category = await Category.findOne({ slug, isActive: true }).lean();
  if (!category) throw new ApiError(404, 'Category not found');
  return category;
};

// Reorder categories - update order field for multiple categories
export const reorderCategories = async (updates: Array<{ id: string; order: number }>) => {
  const bulkOps = updates.map(({ id, order }) => ({
    updateOne: {
      filter: { _id: id },
      update: { $set: { order } }
    }
  }));

  await Category.bulkWrite(bulkOps);
  return { success: true, updated: updates.length };
};

export const updateCategory = async (id: string, data: Partial<ICategory>) => {
  // Prevent changing isMain after creation
  if (data.isMain !== undefined) {
    const existing = await Category.findById(id);
    if (existing && existing.isMain !== data.isMain) {
      throw new ApiError(400, 'Cannot change category type after creation');
    }
  }

  const category = await Category.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();

  if (!category) throw new ApiError(404, 'Category not found');
  return category;
};

export const deleteCategory = async (id: string) => {
  // Check if category exists
  const category = await Category.findById(id);
  if (!category) throw new ApiError(404, 'Category not found');

  // Recursively delete all children
  await deleteCategoryAndChildren(id);
};

// Helper function to recursively delete category and all its children
async function deleteCategoryAndChildren(categoryId: string): Promise<void> {
  // Find all direct children
  const children = await Category.find({ parent: categoryId });

  // Recursively delete each child (this will handle grandchildren too)
  for (const child of children) {
    await deleteCategoryAndChildren((child._id as any).toString());
  }

  // After all children are deleted, delete this category
  await Category.findByIdAndDelete(categoryId);
}

// Get count of all descendants (children, grandchildren, etc.)
export const getCategoryDescendantsCount = async (categoryId: string): Promise<number> => {
  let count = 0;

  // Find direct children
  const children = await Category.find({ parent: categoryId });
  count += children.length;

  // Recursively count grandchildren
  for (const child of children) {
    count += await getCategoryDescendantsCount((child._id as any).toString());
  }

  return count;
};

// Get all descendants with their details
export const getCategoryDescendants = async (categoryId: string): Promise<ICategory[]> => {
  const descendants: ICategory[] = [];

  // Find direct children
  const children = await Category.find({ parent: categoryId }).lean();

  // Add direct children
  descendants.push(...children);

  // Recursively get grandchildren
  for (const child of children) {
    const grandchildren = await getCategoryDescendants((child._id as any).toString());
    descendants.push(...grandchildren);
  }

  return descendants;
};

export const getCategoryHierarchy = async () => {
  // Fetch all active Level 0 (Parent) categories
  const parentCategories = await Category.find({ level: 0, isActive: true })
    .select('_id name slug description image')
    .sort({ order: 1, createdAt: 1 })
    .lean();

  // For each parent category, fetch its children (Level 1 - Main)
  const categoryHierarchy = await Promise.all(
    parentCategories.map(async (parent) => {
      const mainCategories = await Category.find({
        parent: parent._id,
        level: 1,
        isActive: true,
      })
        .select('_id name slug')
        .sort({ order: 1, createdAt: 1 })
        .lean();

      // For each main category, fetch its children (Level 2 - Sub)
      const mainWithSubs = await Promise.all(
        mainCategories.map(async (main) => {
          const subCategories = await Category.find({
            parent: main._id,
            level: 2,
            isActive: true,
          })
            .select('_id name slug')
            .sort({ order: 1, createdAt: 1 })
            .lean();

          return {
            ...main,
            subcategories: subCategories,
          };
        })
      );

      return {
        ...parent,
        mainCategories: mainWithSubs,
      };
    })
  );

  return categoryHierarchy;
};