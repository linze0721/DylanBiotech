import express from 'express';
import { layoutController } from './layout.controller';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Layout
 *   description: Dynamic application layouts and section APIs
 */

/**
 * @swagger
 * /layout/homepage:
 *   get:
 *     summary: Get homepage layout configuration
 *     tags: [Layout]
 *     responses:
 *       200:
 *         description: Success
 */
router.route('/homepage')
    .get(layoutController.getHomepageLayout);

export default router;
