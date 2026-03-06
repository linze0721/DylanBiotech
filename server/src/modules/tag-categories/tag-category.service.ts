
import { TagCategoryRepository } from "./tag-category.repository";
import { ProductRepository } from "../../modules/products/product.repository";
import { ITagCategory } from "./models/tag-category.model";
import { AppError } from "../core/errors/AppError";

export class TagCategoryService {
  private tagCategoryRepository: TagCategoryRepository;
  private productRepository: ProductRepository;

  constructor() {
    this.tagCategoryRepository = new TagCategoryRepository();
    this.productRepository = new ProductRepository();
  }

  async createTag(data: Partial<ITagCategory>): Promise<ITagCategory> {
    return await this.tagCategoryRepository.create(data);
  }

  async getAllTags(isActive?: boolean, all?: boolean) {
    const query: any = {};

    if (all) {
      // Return all tags
    } else if (isActive !== undefined) {
      query.isActive = isActive;
    } else {
      query.isActive = true;
    }

    const tags = await this.tagCategoryRepository.findAllSorted(query);

    // Populate product counts dynamically
    const tagsWithCounts = await Promise.all(tags.map(async (tag) => {
      const count = await this.productRepository.count({ tagCategories: tag._id });
      return { ...tag, productCount: count };
    }));

    return tagsWithCounts;
  }

  async getTagBySlug(slug: string) {
    const tag = await this.tagCategoryRepository.findBySlug(slug);
    if (!tag) throw new AppError('Tag not found', 404);
    return tag;
  }

  async updateTag(id: string, data: Partial<ITagCategory>) {
    const tag = await this.tagCategoryRepository.update(id, data);
    if (!tag) throw new AppError('Tag not found', 404);
    return tag;
  }

  async deleteTag(id: string) {
    const tag = await this.tagCategoryRepository.delete(id);
    if (!tag) throw new AppError('Tag not found', 404);
  }
}