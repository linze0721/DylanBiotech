import { Router } from 'express';
import { getAuditLogs, getAuditLogById } from './audit.controller';
import { protect, restrictToAdmin, requireSuperAdmin } from '../auth/auth.middleware';

const router = Router();

// Only Super Admins can view audit logs
router.use(protect);
router.use(restrictToAdmin);
router.use(requireSuperAdmin); // Consider changing to a specific permission if needed

router.get('/', getAuditLogs);
router.get('/:id', getAuditLogById);

export default router;
