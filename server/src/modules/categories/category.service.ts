
// src/services/categoryService.ts
import { ICategory } from './models/category.model';
import { AppError } from '../core/errors/AppError';
import { CategoryRepository } from './category.repository';

export class CategoryService {
  private categoryRepository: CategoryRepository;

  constructor() {
    this.categoryRepository = new CategoryRepository();
  }

  async createCategory(data: Partial<ICategory>): Promise<ICategory> {
    // Determine level and validate parent
    if (data.parent) {
      const parentId = data.parent.toString();
      const parentCat = await this.categoryRepository.findById(parentId);
      if (!parentCat) throw new AppError('Parent category not found', 404);

      // Check max level (Level 2 is the maximum)
      if (parentCat.level >= 2) {
        throw new AppError('Cannot create subcategory under Level 2 category', 400);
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
    const existingCategory = await this.categoryRepository.findByNameAndParent(data.name!, data.parent?.toString() || null);

    if (existingCategory) {
      throw new AppError('Category with this name already exists under the same parent', 400);
    }

    return await this.categoryRepository.create(data);
  }

  async getAllCategories(isMain?: boolean, isActive?: boolean, all?: boolean) {
    const query: any = {};

    if (all) {
      // Don't add isActive filter - return all categories
    } else if (isActive !== undefined) {
      query.isActive = isActive;
    } else {
      query.isActive = true;
    }

    if (isMain !== undefined) query.isMain = isMain;

    return await this.categoryRepository.findAllSorted(query);
  }

  async getCategoryBySlug(slug: string) {
    const category = await this.categoryRepository.findBySlug(slug);
    if (!category) throw new AppError('Category not found', 404);
    return category;
  }

  // Reorder categories
  async reorderCategories(updates: Array<{ id: string; order: number }>) {
    await this.categoryRepository.bulkUpdateOrder(updates);
    return { success: true, updated: updates.length };
  }

  async updateCategory(id: string, data: Partial<ICategory>) {
    // Prevent changing isMain after creation
    if (data.isMain !== undefined) {
      const existing = await this.categoryRepository.findById(id);
      if (existing && existing.isMain !== data.isMain) {
        throw new AppError('Cannot change category type after creation', 400);
      }
    }

    const category = await this.categoryRepository.update(id, data);
    if (!category) throw new AppError('Category not found', 404);
    return category;
  }

  async deleteCategory(id: string) {
    const category = await this.categoryRepository.findById(id);
    if (!category) throw new AppError('Category not found', 404);

    // Recursively delete all children
    await this.deleteCategoryAndChildren(id);
  }

  // Helper function to recursively delete category and all its children
  private async deleteCategoryAndChildren(categoryId: string): Promise<void> {
    const children = await this.categoryRepository.findChildren(categoryId);

    for (const child of children) {
      await this.deleteCategoryAndChildren((child._id as any).toString());
    }

    await this.categoryRepository.delete(categoryId);
  }

  // Get count of all descendants
  async getCategoryDescendantsCount(categoryId: string): Promise<number> {
    let count = 0;
    const children = await this.categoryRepository.findChildren(categoryId);
    count += children.length;

    for (const child of children) {
      count += await this.getCategoryDescendantsCount((child._id as any).toString());
    }

    return count;
  }

  // Get all descendants with their details
  async getCategoryDescendants(categoryId: string): Promise<ICategory[]> {
    const descendants: ICategory[] = [];
    const children = await this.categoryRepository.findChildren(categoryId);

    descendants.push(...children);

    for (const child of children) {
      const grandchildren = await this.getCategoryDescendants((child._id as any).toString());
      descendants.push(...grandchildren);
    }

    return descendants;
  }

  async getCategoryHierarchy() {
    // Fetch all active Level 0 (Parent) categories
    const parentCategories = await this.categoryRepository.findAllSorted({ level: 0, isActive: true });

    // Recursive-ish structure building - could be optimized but sticking to logic structure for now
    // Using Promise.all to fetch children in parallel
    const categoryHierarchy = await Promise.all(
      parentCategories.map(async (parent) => {
        const mainCategories = await this.categoryRepository.findAllSorted({
          parent: parent._id,
          level: 1,
          isActive: true,
        });

        const mainWithSubs = await Promise.all(
          mainCategories.map(async (main) => {
            const subCategories = await this.categoryRepository.findAllSorted({
              parent: main._id,
              level: 2,
              isActive: true,
            });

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
  }
}