import express from 'express';
import { submitContactForm, subscribeNewsletter } from './communication.controller';
import { validate } from '../core/middleware/validation.middleware';
import { publicCheckLimiter } from '../core/middleware/rate-limiter.middleware';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Communications
 *   description: Contact form and newsletter endpoints
 */

/**
 * @swagger
 * /api/communications/contact:
 *   post:
 *     summary: Submit contact form
 *     tags: [Communications]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - subject
 *               - message
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *               email:
 *                 type: string
 *                 format: email
 *               subject:
 *                 type: string
 *                 minLength: 3
 *               message:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       200:
 *         description: Message sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *       400:
 *         description: Validation error
 *       500:
 *         description: Server error
 */
router.post('/contact', publicCheckLimiter, submitContactForm);

/**
 * @swagger
 * /api/communications/newsletter/subscribe:
 *   post:
 *     summary: Subscribe to newsletter
 *     tags: [Communications]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: Subscribed successfully
 *       400:
 *         description: Invalid email
 */
router.post('/newsletter/subscribe', publicCheckLimiter, subscribeNewsletter);

export default router;
