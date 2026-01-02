import express from 'express';
import { seedOnnPolo } from '../controllers/seedController';
import { protect, isAdmin } from '../middleware/authMiddleware';

const router = express.Router();

// Seed endpoints (protected - admin/super admin only)
router.post('/onn-polo', protect, isAdmin, seedOnnPolo);

export default router;
