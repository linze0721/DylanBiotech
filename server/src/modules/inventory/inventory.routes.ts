import { Router } from 'express';
import * as inventoryCtrl from './inventory.controller';
import { protect } from '../auth/auth.middleware';
import { requirePermission } from '../auth/middleware/permission.middleware';
import { Permission } from '../../types/permissions';
import { validate } from '../core/middleware/validation.middleware';
import { 
    getInventoryHistorySchema,
    adjustStockSchema,
    bulkUpdateStockSchema,
    getInventoryReportSchema
} from './inventory.validation';

const router = Router();

// Endpoint to view history of a specific product
router.get(
    '/:productId/history',
    protect,
    requirePermission(Permission.VIEW_PRODUCTS),
    validate(getInventoryHistorySchema),
    inventoryCtrl.getInventoryHistory
);

// Endpoint to adjust stock for a product
router.post(
    '/:productId/adjust',
    protect,
    requirePermission(Permission.UPDATE_PRODUCTS),
    validate(adjustStockSchema),
    inventoryCtrl.adjustStock
);

// Endpoint for bulk stock updates
router.post(
    '/bulk-update',
    protect,
    requirePermission(Permission.UPDATE_PRODUCTS),
    validate(bulkUpdateStockSchema),
    inventoryCtrl.bulkUpdateStock
);

// Endpoint for inventory reports
router.get(
    '/report',
    protect,
    requirePermission(Permission.VIEW_PRODUCTS),
    validate(getInventoryReportSchema),
    inventoryCtrl.getInventoryReport
);

export default router;
