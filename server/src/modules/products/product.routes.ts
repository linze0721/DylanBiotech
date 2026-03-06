// src/routes/productRoutes.ts
import { Router } from 'express';
import * as productCtrl from './product.controller';
import { protect, optionalProtect } from '../auth/auth.middleware';
import { requirePermission } from '../auth/middleware/permission.middleware';
import { validate } from '../core/middleware/validation.middleware';
import { cache, clearCache } from '../core/middleware/cache.middleware';
import { auditLog } from '../audit/audit.middleware';
import { upload } from '../upload/middleware/upload.middleware';
import { Permission } from '../../types/permissions';
import {
  listProductsSchema,
  getProductSchema,
  createProductSchema,
  updateProductSchema,
  deleteProductSchema,
  createVariantSchema,
  updateVariantSchema,
  getVariantsSchema,
} from './product.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product management
 */

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: List products
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of products
 */
router.get('/', optionalProtect, cache(300), validate(listProductsSchema), productCtrl.listProducts);

/**
 * @swagger
 * /api/products/{id}:
 *   get:
 *     summary: Get product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product details
 *       404:
 *         description: Product not found
 */
router.get('/:id', cache(300), validate(getProductSchema), productCtrl.getProduct);

/**
 * @swagger
 * /api/products/{id}/recommendations:
 *   get:
 *     summary: Get product recommendations (Similar & Complementary)
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product recommendations
 */
router.get('/:id/recommendations', cache(300), productCtrl.getProductRecommendations);

/**
 * @swagger
 * /api/products/{productId}/variants:
 *   get:
 *     summary: Get variants for a product
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of variants
 */
router.get('/:productId/variants', cache(300), validate(getVariantsSchema), productCtrl.getVariants);

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create new product (Admin)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               stock:
 *                 type: number
 *               mainCategory:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Product created
 */
router.post(
  '/',
  protect,
  requirePermission(Permission.CREATE_PRODUCTS),
  auditLog('Product'),
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'images', maxCount: 10 },
  ]),
  validate(createProductSchema),
  clearCache('/api/v1/products'),
  productCtrl.createProduct
);

/**
 * @swagger
 * /api/products/{id}:
 *   put:
 *     summary: Update product (Admin)
 *     tags: [Products]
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
 *               price:
 *                 type: number
 *     responses:
 *       200:
 *         description: Product updated
 */
router.put(
  '/:id',
  protect,
  requirePermission(Permission.UPDATE_PRODUCTS),
  auditLog('Product'),
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'images', maxCount: 10 },
  ]),
  validate(updateProductSchema),
  clearCache('/api/v1/products'),
  productCtrl.updateProduct
);

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Delete product (Admin)
 *     tags: [Products]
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
 *         description: Product deleted
 */
router.delete(
  '/:id',
  protect,
  requirePermission(Permission.DELETE_PRODUCTS),
  auditLog('Product'),
  validate(deleteProductSchema),
  clearCache('/api/v1/products'),
  productCtrl.deleteProduct
);

/**
 * @swagger
 * /api/products/bulk-operations:
 *   post:
 *     summary: Perform bulk operations (Admin)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *               action:
 *                 type: string
 *                 enum: [delete, activate, deactivate]
 *     responses:
 *       200:
 *         description: Operation successful
 */
router.post(
  '/bulk-operations',
  protect,
  requirePermission(Permission.DELETE_PRODUCTS),
  auditLog('Product_Bulk'),
  clearCache('/api/v1/products'),
  productCtrl.bulkProductOperations
);

// Variant routes (admin-only creation)

/**
 * @swagger
 * /api/products/variants:
 *   post:
 *     summary: Create product variant (Admin)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               product:
 *                 type: string
 *                 description: Product ID
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               sku:
 *                 type: string
 *     responses:
 *       201:
 *         description: Variant created
 */
router.post(
  '/variants',
  protect,
  requirePermission(Permission.CREATE_PRODUCTS),
  auditLog('ProductVariant'),
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'galleryImages', maxCount: 10 },
  ]),
  validate(createVariantSchema),
  clearCache('/api/v1/products'),
  productCtrl.createVariant
);

/**
 * @swagger
 * /api/products/variants/{id}:
 *   put:
 *     summary: Update product variant (Admin)
 *     tags: [Products]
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
 *               price:
 *                 type: number
 *     responses:
 *       200:
 *         description: Variant updated
 */
router.put(
  '/variants/:id',
  protect,
  requirePermission(Permission.UPDATE_PRODUCTS),
  auditLog('ProductVariant'),
  upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'galleryImages', maxCount: 10 },
  ]),
  validate(updateVariantSchema),
  clearCache('/api/v1/products'),
  productCtrl.updateVariant
);

/**
 * @swagger
 * /api/products/variants/{id}:
 *   delete:
 *     summary: Delete product variant (Admin)
 *     tags: [Products]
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
 *         description: Variant deleted
 */
router.delete(
  '/variants/:id',
  protect,
  requirePermission(Permission.DELETE_PRODUCTS),
  auditLog('ProductVariant'),
  clearCache('/api/v1/products'),
  productCtrl.deleteVariant
);

/**
 * @swagger
 * /api/products/validate-cart:
 *   post:
 *     summary: Validate cart items
 *     tags: [Products]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     product:
 *                       type: string
 *                     quantity:
 *                       type: number
 *                     variant:
 *                       type: string
 *     responses:
 *       200:
 *         description: Cart items validated
 */
router.post('/validate-cart', productCtrl.validateCart);

export default router;