import express from 'express';
import { protect, isAdmin } from '../auth/auth.middleware';
import {
    getAdminSettings,
    updateSettings,
    getPublicSettings
} from './settings.controller';
import { validate } from '../core/middleware/validation.middleware';
import { updateSettingsSchema } from './settings.validation';

const router = express.Router();

// Public routes
router.get('/public', getPublicSettings);

// Admin routes
router.get('/admin', protect, isAdmin, getAdminSettings);
router.put('/admin', protect, isAdmin, validate(updateSettingsSchema), updateSettings);

export default router;
