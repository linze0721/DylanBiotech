import { Router } from 'express';
import { getFinancialStats, getInventoryStats } from '../controllers/analyticsController';
import { protect, isAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/financial', protect, isAdmin, getFinancialStats);
router.get('/inventory', protect, isAdmin, getInventoryStats);

export default router;
