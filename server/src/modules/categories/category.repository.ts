
import { BaseRepository } from "../core/repository/base.repository";
import Category, { ICategory } from "./models/category.model";
import { FilterQuery } from "mongoose";

export class CategoryRepository extends BaseRepository<ICategory> {
    constructor() {
        super(Category);
    }

    async findByNameAndParent(name: string, parent: string | null): Promise<ICategory | null> {
        return await this.model.findOne({
            name: name,
            parent: parent
        });
    }

    async findBySlug(slug: string): Promise<ICategory | null> {
        return await this.model.findOne({ slug, isActive: true }).lean() as any;
    }

    async findChildren(parentId: string): Promise<ICategory[]> {
        return await this.model.find({ parent: parentId }).lean() as any;
    }

    async findAllSorted(filter: FilterQuery<ICategory> = {}): Promise<ICategory[]> {
        return await this.model.find(filter).sort({ order: 1, createdAt: 1 }).lean() as any;
    }

    async bulkUpdateOrder(updates: Array<{ id: string; order: number }>): Promise<void> {
        const bulkOps = updates.map(({ id, order }) => ({
            updateOne: {
                filter: { _id: id },
                update: { $set: { order } }
            }
        }));
        await this.model.bulkWrite(bulkOps);
    }

    // Hierarchy specific queries can remain here or be composed in service utilizing find()
    // keeping it simple effectively
}
