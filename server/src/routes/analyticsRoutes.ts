import { Router } from 'express';
import { getFinancialStats } from '../controllers/analyticsController';
import { protect, isAdmin } from '../middleware/authMiddleware';

const router = Router();

router.get('/financial', protect, isAdmin, getFinancialStats);

export default router;
