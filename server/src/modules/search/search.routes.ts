import { Router } from 'express';
import * as searchCtrl from './search.controller';
import { cache } from '../core/middleware/cache.middleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Search
 *   description: Global Search Management
 */

/**
 * @swagger
 * /api/v1/search/suggestions:
 *   get:
 *     summary: Get autocomplete suggestions for global search
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Search suggestions
 */
router.get('/suggestions', cache(300), searchCtrl.getSuggestions);

/**
 * @swagger
 * /api/v1/search:
 *   get:
 *     summary: Full global search with pagination and filters
 *     tags: [Search]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Search results
 */
// NOTE: Not cached so we can accurately track search analytics
router.get('/', searchCtrl.searchGlobal);

/**
 * @swagger
 * /api/v1/search/trending:
 *   get:
 *     summary: Get trending search terms
 *     tags: [Search]
 *     responses:
 *       200:
 *         description: Trending searches
 */
router.get('/trending', cache(600), searchCtrl.getTrendingSearches);

export default router;
