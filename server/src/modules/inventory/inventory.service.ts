
import { InventoryRepository } from "./inventory.repository";
import { IInventoryLog } from "./models/inventory-log.model";

export class InventoryService {
    private inventoryRepository: InventoryRepository;

    constructor() {
        this.inventoryRepository = new InventoryRepository();
    }

    async getHistory(productId: string, page: number, limit: number): Promise<{ logs: IInventoryLog[]; total: number; pages: number }> {
        const { logs, total } = await this.inventoryRepository.findByProduct(productId, page, limit);
        const pages = Math.ceil(total / limit);

        return { logs, total, pages };
    }
}
