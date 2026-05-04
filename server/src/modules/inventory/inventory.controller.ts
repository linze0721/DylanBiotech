
/**
 * Inventory Controller
 * 
 * WORKFLOW: Inventory Management System
 * =====================================
 * 
 * OVERVIEW:
 * ========
 * This module handles all inventory-related operations including
 * stock adjustments, history tracking, bulk updates, and reporting.
 * 
 * STOCK ADJUSTMENT FLOW:
 * ======================
 * 
 * Admin initiates adjustment
 *         │
 *         ▼
 * ┌───────────────────┐
 * │  Validation       │ ──> Check product/variant exists
 * │  (Service Layer)  │ ──> Validate adjustment amount ≠ 0
 * └─────────┬─────────┘
 *           │
 *           ▼
 * ┌───────────────────┐
 * │  Get Current      │ ──> Fetch current stock from DB
 * │  Stock            │
 * └─────────┬─────────┘
 *           │
 *           ▼
 * ┌───────────────────┐
 * │  Update Stock     │ ──> Apply adjustment (positive/negative)
 * │  (Product/Variant)│ ──> Ensure new stock ≥ 0
 * └─────────┬─────────┘
 *           │
 *           ▼
 * ┌───────────────────┐
 * │  Create Log       │ ──> Record in InventoryLog collection
 * │  Entry            │ ──> previousStock, newStock, changeAmount
 * │                   │ ──> reason, adminId, timestamp
 * └─────────┬─────────┘
 *           │
 *           ▼
 * ┌───────────────────┐
 * │  Return Response  │ ──> Updated product + log entry
 * └───────────────────┘
 * 
 * BULK UPDATE FLOW:
 * ================
 * Admin provides array of updates
 *         │
 *         ▼
 * ┌───────────────────┐
 * │  Process Each     │ ──> Loop through updates array
 * │  Update           │ ──> Call adjustStock for each
 * └─────────┬─────────┘
 *           │
 *           ▼
 * ┌───────────────────┐
 * │  Track Results    │ ──> Count successes/failures
 * │                   │ ──> Collect error messages
 * └─────────┬─────────┘
 *           │
 *           ▼
 * ┌───────────────────┐
 * │  Return Summary   │ ──> { success: N, failed: N, errors: [] }
 * └───────────────────┘
 * 
 * INVENTORY REPORT:
 * ================
 * Filters: lowStock, outOfStock, category, dateRange
 *         │
 *         ▼
 * ┌───────────────────┐
 * │  Query Products   │ ──> Apply filters to Product collection
 * └─────────┬─────────┘
 *           │
 *           ▼
 * ┌───────────────────┐
 * │  Calculate        │ ──> totalProducts, totalStock
 * │  Summary Stats    │ ──> lowStockCount, outOfStockCount
 * │                   │ ──> stockValue (stock × price)
 * └─────────┬─────────┘
 *           │
 *           ▼
 * ┌───────────────────┐
 * │  Return Report    │ ──> { products: [], summary: {} }
 * └───────────────────┘
 * 
 * AUDIT TRAIL:
 * ===========
 * Every stock change is logged with:
 * - Product/Variant reference
 * - Previous → New stock values
 * - Change amount (+/-)
 * - Reason for change
 * - Admin who made the change
 * - Timestamp
 * 
 * API ENDPOINTS:
 * =============
 * GET  /api/inventory/:productId/history  ──> View stock history
 * POST /api/inventory/:productId/adjust   ──> Adjust stock
 * POST /api/inventory/bulk-update         ──> Bulk stock update
 * GET  /api/inventory/report              ──> Inventory report
 */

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

// 🔐 POST Adjust Stock (Admin only)
export const adjustStock = catchAsync(async (req: Request, res: Response) => {
    const { productId } = req.params;
    const { adjustment, reason, variantSku } = req.body;
    const adminId = (req as any).user._id;

    const result = await inventoryService.adjustStock(
        productId as string,
        adjustment,
        reason,
        adminId,
        variantSku
    );

    res.status(200).json(ApiResponse.success('Stock adjusted successfully', {
        success: true,
        product: result.product,
        log: result.log
    }));
});

// 🔐 POST Bulk Update Stock (Admin only)
export const bulkUpdateStock = catchAsync(async (req: Request, res: Response) => {
    const { updates } = req.body;
    const adminId = (req as any).user._id;

    const result = await inventoryService.bulkUpdateStock(updates, adminId);

    res.status(200).json(ApiResponse.success('Bulk stock update completed', {
        success: true,
        result
    }));
});

// 🔐 GET Inventory Report (Admin only)
export const getInventoryReport = catchAsync(async (req: Request, res: Response) => {
    const { lowStock, outOfStock, category, startDate, endDate } = req.query;

    const filters: any = {};
    if (lowStock === 'true') filters.lowStock = true;
    if (outOfStock === 'true') filters.outOfStock = true;
    if (category) filters.category = category;
    if (startDate) filters.startDate = new Date(startDate as string);
    if (endDate) filters.endDate = new Date(endDate as string);

    const result = await inventoryService.getInventoryReport(filters);

    res.status(200).json(ApiResponse.success('Inventory report generated', {
        success: true,
        ...result
    }));
});
