
import { Request, Response } from 'express';
import { InventoryService } from './inventory.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';

const inventoryService = new InventoryService();

// 🔐 GET Inventory History (Admin only)
export const getInventoryHistory = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;

    const result = await inventoryService.getHistory(productId as string, pageNum, limitNum);

    res.status(200).json(ApiResponse.success('Inventory history fetched successfully', {
        success: true,
        logs: result.logs,
        pagination: {
            total: result.total,
            page: pageNum,
            limit: limitNum,
            pages: result.pages
        }
    }));
});
