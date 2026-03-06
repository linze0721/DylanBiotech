
import { Model, Document, FilterQuery, UpdateQuery, QueryOptions } from 'mongoose';

export abstract class BaseRepository<T extends Document> {
    constructor(protected readonly model: Model<T>) { }

    async create(data: Partial<T>): Promise<T> {
        return await this.model.create(data);
    }

    async findById(id: string, projection?: any, options?: QueryOptions): Promise<T | null> {
        return await this.model.findById(id, projection, options);
    }

    async findOne(filter: FilterQuery<T>, projection?: any, options?: QueryOptions): Promise<T | null> {
        return await this.model.findOne(filter, projection, options);
    }

    async findAll(filter: FilterQuery<T> = {}, projection?: any, options?: QueryOptions): Promise<T[]> {
        return await this.model.find(filter, projection, options);
    }

    async update(id: string, update: UpdateQuery<T>, options: QueryOptions = { new: true }): Promise<T | null> {
        return await this.model.findByIdAndUpdate(id, update, options);
    }

    async delete(id: string): Promise<T | null> {
        return await this.model.findByIdAndDelete(id);
    }

    async count(filter: FilterQuery<T> = {}): Promise<number> {
        return await this.model.countDocuments(filter);
    }
}
