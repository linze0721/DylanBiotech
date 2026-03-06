import { Router } from 'express';
import * as ctrl from './tag-category.controller';
import { protect } from '../auth/auth.middleware';
import { requirePermission } from '../auth/middleware/permission.middleware';
import { upload } from '../upload/middleware/upload.middleware';
import { validate } from '../core/middleware/validation.middleware';
import { Permission } from '../../types/permissions';
import {
  createTagSchema,
  updateTagSchema,
  getTagSchema,
  deleteTagSchema,
} from './tag-category.validation';

const router = Router();

// Public
router.get('/', ctrl.listTags);
router.get('/:slug', validate(getTagSchema), ctrl.getTag);

// Admin routes with permission checks
router.post(
  '/',
  protect,
  requirePermission(Permission.MANAGE_TAG_CATEGORIES),
  upload.single('icon'),
  validate(createTagSchema),
  ctrl.createTag
);
router.put(
  '/:id',
  protect,
  requirePermission(Permission.MANAGE_TAG_CATEGORIES),
  upload.single('icon'),
  validate(updateTagSchema),
  ctrl.updateTag
);
router.delete(
  '/:id',
  protect,
  requirePermission(Permission.MANAGE_TAG_CATEGORIES),
  validate(deleteTagSchema),
  ctrl.deleteTag
);

export default router;