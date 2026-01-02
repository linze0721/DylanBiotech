import { Request, Response } from 'express';
import asyncHandler from 'express-async-handler';
import InventoryLogModel from '../models/InventoryLog';
import { ApiError } from '../utils/apiError';

// 🔐 GET Inventory History (Admin only)
export const getInventoryHistory = asyncHandler(async (req: Request, res: Response) => {
    const { productId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 20;
    const skip = (pageNum - 1) * limitNum;

    const logs = await InventoryLogModel.find({ product: productId })
        .populate('adminId', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum)
        .lean();

    const total = await InventoryLogModel.countDocuments({ product: productId });

    res.json({
        success: true,
        logs,
        pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            pages: Math.ceil(total / limitNum)
        }
    });
});
