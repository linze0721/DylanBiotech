import express from 'express';
import { protect } from '../auth/auth.middleware';
import upload from './middleware/upload.middleware';
import { uploadImage } from './upload.controller';

const router = express.Router();

// All upload routes require admin authentication
router.use(protect);

/**
 * @swagger
 * /api/v1/upload/image:
 *   post:
 *     summary: Upload a single image to Cloudinary
 *     tags: [Uploads]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *               folder:
 *                 type: string
 *                 description: Optional Cloudinary folder name (e.g. 'homepage-layouts')
 *     responses:
 *       200:
 *         description: Image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   type: object
 *                   properties:
 *                     url:
 *                       type: string
 *                     public_id:
 *                       type: string
 */
router.post('/image', upload.single('image'), uploadImage);

export default router;
