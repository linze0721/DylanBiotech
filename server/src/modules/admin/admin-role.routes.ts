import { Router } from 'express';
import {
    getRoles,
    getRoleById,
    createRole,
    updateRole,
    deleteRole,
    getPermissions
} from './admin-role.controller';
import { protect, restrictToAdmin, requirePermission } from '../auth/auth.middleware';
import { Permission } from '../../types/permissions';

const router = Router();

// All role routes require Super Admin level or the 'MANAGE_ADMIN_PERMISSIONS' permission
router.use(protect);
router.use(restrictToAdmin);
router.use(requirePermission([Permission.MANAGE_ADMIN_PERMISSIONS]));

router.get('/', getRoles);
router.post('/', createRole);

// Special route for getting the raw enum array mapping
router.get('/all-permissions', getPermissions);

router.get('/:id', getRoleById);
router.put('/:id', updateRole);
router.delete('/:id', deleteRole);

export default router;
