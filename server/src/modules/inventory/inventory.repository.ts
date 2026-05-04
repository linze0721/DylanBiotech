
import { BaseRepository } from "../core/repository/base.repository";
import InventoryLogModel, { IInventoryLog } from "./models/inventory-log.model";
import ProductModel from "../products/models/product.model";

export class InventoryRepository extends BaseRepository<IInventoryLog> {
    constructor() {
        super(InventoryLogModel);
    }

    async findByProduct(productId: string, page: number, limit: number): Promise<{ logs: IInventoryLog[]; total: number }> {
        const skip = (page - 1) * limit;

        const logs = await this.model.find({ product: productId })
            .populate('adminId', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean() as any;

        const total = await this.model.countDocuments({ product: productId });

        return { logs: logs as IInventoryLog[], total };
    }

    /**
     * Get inventory report with filters
     */
    async getReport(filters: {
        lowStock?: boolean;
        outOfStock?: boolean;
        category?: string;
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        products: any[];
        summary: {
            totalProducts: number;
            totalStock: number;
            lowStockCount: number;
            outOfStockCount: number;
            stockValue: number;
        };
    }> {
        const matchStage: any = {};

        if (filters.category) {
            matchStage.category = filters.category;
        }

        if (filters.lowStock) {
            matchStage.$expr = {
                $lte: ['$stock', { $ifNull: ['$lowStockThreshold', 10] }]
            };
            matchStage.stock = { $gt: 0 };
        }

        if (filters.outOfStock) {
            matchStage.stock = 0;
        }

        const products = await ProductModel.find(matchStage)
            .populate('category', 'name')
            .lean();

        const summary = {
            totalProducts: products.length,
            totalStock: products.reduce((sum, p) => sum + (p.stock || 0), 0),
            lowStockCount: products.filter(p => p.stock > 0 && p.stock <= (p.lowStockThreshold || 10)).length,
            outOfStockCount: products.filter(p => p.stock === 0).length,
            stockValue: products.reduce((sum, p) => sum + ((p.stock || 0) * (p.price || 0)), 0)
        };

        return { products, summary };
    }
}
