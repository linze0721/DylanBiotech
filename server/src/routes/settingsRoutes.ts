import express from 'express';
import { protect, isAdmin } from '../middleware/authMiddleware';
import {
    getAdminSettings,
    updateSettings,
    getPublicSettings
} from '../controllers/settingsController';

const router = express.Router();

// Public routes
router.get('/public', getPublicSettings);

// Admin routes
router.get('/admin', protect, isAdmin, getAdminSettings);
router.put('/admin', protect, isAdmin, updateSettings);

export default router;
