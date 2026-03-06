
import { BaseRepository } from "../core/repository/base.repository";
import TagCategory, { ITagCategory } from "./models/tag-category.model";

export class TagCategoryRepository extends BaseRepository<ITagCategory> {
    constructor() {
        super(TagCategory);
    }

    async findBySlug(slug: string): Promise<ITagCategory | null> {
        return await this.model.findOne({ slug, isActive: true }).lean() as any;
    }

    async findAllSorted(filter: any = {}): Promise<ITagCategory[]> {
        return await this.model.find(filter).sort({ name: 1 }).lean() as any;
    }
}
