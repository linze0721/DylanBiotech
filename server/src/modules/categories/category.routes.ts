import { Router } from 'express';
import * as ctrl from './category.controller';
import { protect } from '../auth/auth.middleware';
import { requirePermission } from '../auth/middleware/permission.middleware';
import { upload } from '../upload/middleware/upload.middleware';
import { validate } from '../core/middleware/validation.middleware';
import { cache, clearCache } from '../core/middleware/cache.middleware';
import { Permission } from '../../types/permissions';
import {
  listCategoriesSchema,
  getCategorySchema,
  createCategorySchema,
  updateCategorySchema,
  deleteCategorySchema,
} from './category.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: Category management
 */

/**
 * @swagger
 * /api/categories:
 *   get:
 *     summary: List categories
 *     tags: [Categories]
 *     parameters:
 *       - in: query
 *         name: isMain
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: all
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: List of categories
 */
router.get('/', cache(300), validate(listCategoriesSchema), ctrl.listCategories);

/**
 * @swagger
 * /api/categories/hierarchy:
 *   get:
 *     summary: Get category hierarchy
 *     tags: [Categories]
 *     responses:
 *       200:
 *         description: Category hierarchy tree
 */
router.get('/hierarchy', cache(300), ctrl.getCategoryHierarchy);

/**
 * @swagger
 * /api/categories/{id}/descendants-count:
 *   get:
 *     summary: Get count of descendant categories
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Count of descendants
 */
router.get('/:id/descendants-count', ctrl.getCategoryDescendantsCount);

/**
 * @swagger
 * /api/categories/{id}/descendants:
 *   get:
 *     summary: Get all descendant categories
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of descendants
 */
router.get('/:id/descendants', ctrl.getCategoryDescendants);

/**
 * @swagger
 * /api/categories/{slug}:
 *   get:
 *     summary: Get category by slug
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Category details
 *       404:
 *         description: Category not found
 */
router.get('/:slug', cache(300), validate(getCategorySchema), ctrl.getCategory);

// Admin routes with permission checks

/**
 * @swagger
 * /api/categories:
 *   post:
 *     summary: Create a new category
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *               isMain:
 *                 type: boolean
 *               parent:
 *                 type: string
 *     responses:
 *       201:
 *         description: Category created
 */
router.post(
  '/',
  protect,
  requirePermission(Permission.MANAGE_CATEGORIES),
  upload.single('image'),
  validate(createCategorySchema),
  clearCache('/api/v1/categories'),
  ctrl.createCategory
);

/**
 * @swagger
 * /api/categories/{id}:
 *   put:
 *     summary: Update a category
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Category updated
 */
router.put(
  '/:id',
  protect,
  requirePermission(Permission.MANAGE_CATEGORIES),
  upload.single('image'),
  validate(updateCategorySchema),
  clearCache('/api/v1/categories'),
  ctrl.updateCategory
);

/**
 * @swagger
 * /api/categories/reorder:
 *   post:
 *     summary: Reorder categories
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - updates
 *             properties:
 *               updates:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     order:
 *                       type: number
 *     responses:
 *       200:
 *         description: Categories reordered
 */
router.post(
  '/reorder',
  protect,
  requirePermission(Permission.MANAGE_CATEGORIES),
  clearCache('/api/v1/categories'),
  ctrl.reorderCategories
);

/**
 * @swagger
 * /api/categories/{id}:
 *   delete:
 *     summary: Delete a category
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Category deleted
 */
router.delete(
  '/:id',
  protect,
  requirePermission(Permission.MANAGE_CATEGORIES),
  validate(deleteCategorySchema),
  clearCache('/api/v1/categories'),
  ctrl.deleteCategory
);

export default router;