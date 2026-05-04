
import { InventoryRepository } from "./inventory.repository";
import { IInventoryLog } from "./models/inventory-log.model";
import { ProductRepository } from "../products/product.repository";
import { ProductVariantRepository } from "../products/product-variant.repository";
import { AppError } from "../core/errors/AppError";

export class InventoryService {
    private inventoryRepository: InventoryRepository;
    private productRepository: ProductRepository;
    private productVariantRepository: ProductVariantRepository;

    constructor() {
        this.inventoryRepository = new InventoryRepository();
        this.productRepository = new ProductRepository();
        this.productVariantRepository = new ProductVariantRepository();
    }

    async getHistory(productId: string, page: number, limit: number): Promise<{ logs: IInventoryLog[]; total: number; pages: number }> {
        const { logs, total } = await this.inventoryRepository.findByProduct(productId, page, limit);
        const pages = Math.ceil(total / limit);

        return { logs, total, pages };
    }

    /**
     * Adjust stock for a product or variant
     */
    async adjustStock(
        productId: string,
        adjustment: number,
        reason: string,
        adminId: string,
        variantSku?: string
    ): Promise<{ product: any; log: IInventoryLog }> {
        // Get current stock
        let currentStock: number;
        let product: any;

        if (variantSku) {
            // Adjust variant stock
            const variant = await this.productVariantRepository.findBySku(variantSku);
            if (!variant) throw new AppError('Variant not found', 404);
            
            currentStock = variant.stock;
            const newStock = Math.max(0, currentStock + adjustment);
            
            await this.productVariantRepository.update(variant._id.toString(), { stock: newStock });
            
            // Get parent product for response
            product = await this.productRepository.findById(productId);
        } else {
            // Adjust parent product stock
            product = await this.productRepository.findById(productId);
            if (!product) throw new AppError('Product not found', 404);
            
            currentStock = product.stock;
            const newStock = Math.max(0, currentStock + adjustment);
            
            await this.productRepository.update(productId, { stock: newStock });
        }

        // Create inventory log
        const log = await this.inventoryRepository.create({
            product: productId as any,
            variantSku,
            previousStock: currentStock,
            newStock: Math.max(0, currentStock + adjustment),
            changeAmount: adjustment,
            reason,
            adminId: adminId as any,
            createdAt: new Date()
        });

        return { product, log };
    }

    /**
     * Bulk update stock for multiple products
     */
    async bulkUpdateStock(
        updates: Array<{
            productId: string;
            adjustment: number;
            reason: string;
            variantSku?: string;
        }>,
        adminId: string
    ): Promise<{ success: number; failed: number; errors: string[] }> {
        const results = { success: 0, failed: 0, errors: [] as string[] };

        for (const update of updates) {
            try {
                await this.adjustStock(
                    update.productId,
                    update.adjustment,
                    update.reason,
                    adminId,
                    update.variantSku
                );
                results.success++;
            } catch (error: any) {
                results.failed++;
                results.errors.push(`Product ${update.productId}: ${error.message}`);
            }
        }

        return results;
    }

    /**
     * Get inventory report with filters
     */
    async getInventoryReport(filters: {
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
        return await this.inventoryRepository.getReport(filters);
    }
}
