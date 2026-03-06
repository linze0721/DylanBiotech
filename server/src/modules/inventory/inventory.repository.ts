
import { BaseRepository } from "../core/repository/base.repository";
import InventoryLogModel, { IInventoryLog } from "./models/inventory-log.model";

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
}
