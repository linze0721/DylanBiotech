// src/routes/adminRoutes.ts
import { Router } from 'express';
import { getDashboardStats } from './admin.controller';
import {
  listAdmins,
  getAdminById,
  updateAdminPermissions,
  grantPermission,
  revokePermission,
} from './admin-permission.controller';
import { protect } from '../auth/auth.middleware';
import { requirePermission, requireSuperAdmin } from '../auth/middleware/permission.middleware';
import { validate } from '../core/middleware/validation.middleware';
import { Permission } from '../../types/permissions';
import {
  listAdminsSchema,
  getAdminByIdSchema,
  updateAdminPermissionsSchema,
  grantPermissionSchema,
  revokePermissionSchema,
} from './admin-permission.validation';

const router = Router();

// Dashboard stats - requires view_dashboard permission
router.get(
  '/stats',
  protect,
  requirePermission(Permission.VIEW_DASHBOARD),
  getDashboardStats
);

// Admin management routes - super admin only
router.get(
  '/admins',
  protect,
  requireSuperAdmin,
  validate(listAdminsSchema),
  listAdmins
);
router.get(
  '/admins/:id',
  protect,
  requireSuperAdmin,
  validate(getAdminByIdSchema),
  getAdminById
);
router.put(
  '/admins/:id/permissions',
  protect,
  requireSuperAdmin,
  validate(updateAdminPermissionsSchema),
  updateAdminPermissions
);
router.post(
  '/admins/:id/permissions/grant',
  protect,
  requireSuperAdmin,
  validate(grantPermissionSchema),
  grantPermission
);
router.post(
  '/admins/:id/permissions/revoke',
  protect,
  requireSuperAdmin,
  validate(revokePermissionSchema),
  revokePermission
);

// Layout management routes
import { layoutController } from '../layout/layout.controller';

router.put(
  '/layout/homepage',
  protect,
  requirePermission(Permission.VIEW_DASHBOARD), // Assuming Dashboard users can edit layout
  layoutController.updateHomepageLayout
);

export default router;

