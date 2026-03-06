import { Router } from 'express';
import * as inventoryCtrl from './inventory.controller';
import { protect } from '../auth/auth.middleware';
import { requirePermission } from '../auth/middleware/permission.middleware';
import { Permission } from '../../types/permissions';
import { validate } from '../core/middleware/validation.middleware';
import { getInventoryHistorySchema } from './inventory.validation';

const router = Router();

// Endpoint to view history of a specific product
router.get(
    '/:productId/history',
    protect,
    requirePermission(Permission.VIEW_PRODUCTS),
    validate(getInventoryHistorySchema),
    inventoryCtrl.getInventoryHistory
);

export default router;
