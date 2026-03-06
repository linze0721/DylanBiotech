// src/routes/userRoutes.ts
import { Router } from 'express';
import {
  getUserProfile,
  updateUserProfile,
  changePassword,
  deleteUserAccount,
  listUsers,
  getUserById,
  updateUserRole,
  deleteUser,
  restoreUser,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress
} from "./user.controller";
import { protect } from '../auth/auth.middleware';
import { requirePermission } from '../auth/middleware/permission.middleware';
import { validate } from '../core/middleware/validation.middleware';
import { Permission } from "../../types/permissions";
import {
  updateProfileSchema,
  changePasswordSchema,
  deleteAccountSchema,
  listUsersSchema,
  getUserByIdSchema,
  updateUserRoleSchema,
  deleteUserSchema,
  restoreUserSchema,
} from "./user.validation";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management and profile operations
 */

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile retrieved successfully
 *       401:
 *         description: Not authorized
 */
router.get('/profile', protect, getUserProfile);

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Update user profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               phone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 */
router.put('/profile', protect, validate(updateProfileSchema), updateUserProfile);

/**
 * @swagger
 * /api/users/change-password:
 *   post:
 *     summary: Change user password
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password updated successfully
 */
router.post('/change-password', protect, validate(changePasswordSchema), changePassword);

/**
 * @swagger
 * /api/users/delete-account:
 *   delete:
 *     summary: Delete user account (self)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - password
 *             properties:
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Account deleted successfully
 */
router.route("/delete-account")
  .delete(protect, validate(deleteAccountSchema), deleteUserAccount);

// Address Routes

/**
 * @swagger
 * /api/users/profile/address:
 *   post:
 *     summary: Add new address
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - street
 *               - city
 *               - state
 *               - zipCode
 *               - country
 *               - type
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               street:
 *                 type: string
 *               landmark:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               zipCode:
 *                 type: string
 *               country:
 *                 type: string
 *               type:
 *                 type: string
 *                 enum: [Home, Work, Other]
 *               isDefault:
 *                 type: boolean
 *     responses:
 *       201:
 *         description: Address added successfully
 */
router.post('/profile/address', protect, addAddress);

/**
 * @swagger
 * /api/users/profile/address/{id}:
 *   put:
 *     summary: Update address
 *     tags: [Users]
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
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               street:
 *                 type: string
 *     responses:
 *       200:
 *         description: Address updated successfully
 */
router.put('/profile/address/:id', protect, updateAddress);

/**
 * @swagger
 * /api/users/profile/address/{id}:
 *   delete:
 *     summary: Delete address
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Address deleted successfully
 */
router.delete('/profile/address/:id', protect, deleteAddress);

/**
 * @swagger
 * /api/users/profile/address/{id}/default:
 *   put:
 *     summary: Set default address
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Address set as default
 */
router.put('/profile/address/:id/default', protect, setDefaultAddress);

// Admin-only routes

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: List all users (Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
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
 *         name: role
 *         schema:
 *           type: string
 *           enum: [user, admin]
 *     responses:
 *       200:
 *         description: List of users
 */
router.get(
  '/',
  protect,
  requirePermission(Permission.VIEW_USERS),
  validate(listUsersSchema),
  listUsers
);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID (Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User details
 */
router.get(
  '/:id',
  protect,
  requirePermission(Permission.VIEW_USERS),
  validate(getUserByIdSchema),
  getUserById
);

/**
 * @swagger
 * /api/users/{id}/role:
 *   put:
 *     summary: Update user role (Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *               adminLevel:
 *                 type: number
 *     responses:
 *       200:
 *         description: Role updated successfully
 */
router.put(
  '/:id/role',
  protect,
  requirePermission(Permission.MANAGE_USER_ROLES),
  validate(updateUserRoleSchema),
  updateUserRole
);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete user (Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 */
router.delete(
  '/:id',
  protect,
  requirePermission(Permission.DELETE_USERS),
  validate(deleteUserSchema),
  deleteUser
);

/**
 * @swagger
 * /api/users/{id}/restore:
 *   post:
 *     summary: Restore deleted user (Admin)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User restored
 */
router.post(
  '/:id/restore',
  protect,
  requirePermission(Permission.MANAGE_USERS),
  validate(restoreUserSchema),
  restoreUser
);

export default router;