import { Router } from 'express';
import * as inventoryCtrl from '../controllers/inventoryController';
import { protect } from '../middleware/authMiddleware';
import { requirePermission } from '../middleware/permissionMiddleware';
import { Permission } from '../types/permissions';

const router = Router();

// Endpoint to view history of a specific product
router.get(
    '/:productId/history',
    protect,
    requirePermission(Permission.VIEW_PRODUCTS),
    inventoryCtrl.getInventoryHistory
);

export default router;
