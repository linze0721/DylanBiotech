
import { BaseRepository } from "../core/repository/base.repository";
import ProductVariantModel, { IProductVariant } from "./models/product-variant.model";

export class ProductVariantRepository extends BaseRepository<IProductVariant> {
    constructor() {
        super(ProductVariantModel);
    }

    async findBySku(sku: string, excludeId?: string): Promise<IProductVariant | null> {
        const query: any = { sku };
        if (excludeId) {
            query._id = { $ne: excludeId };
        }
        return await this.model.findOne(query);
    }

    async findByProductId(productId: string): Promise<IProductVariant[]> {
        return await this.model.find({ product: productId, isActive: true }).lean() as any;
    }

    async findActiveVariant(variantId: string, productId: string): Promise<IProductVariant | null> {
        return await this.model.findOne({ _id: variantId, product: productId, isActive: true });
    }
}
