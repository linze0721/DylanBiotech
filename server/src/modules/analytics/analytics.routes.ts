import { Router } from 'express';
import { getFinancialStats, getInventoryStats } from './analytics.controller';
import { protect, isAdmin } from '../auth/auth.middleware';
import { validate } from '../core/middleware/validation.middleware';
import { analyticsQuerySchema } from './analytics.validation';

const router = Router();

router.get('/financial', protect, isAdmin, validate(analyticsQuerySchema), getFinancialStats);
router.get('/inventory', protect, isAdmin, validate(analyticsQuerySchema), getInventoryStats);

export default router;
