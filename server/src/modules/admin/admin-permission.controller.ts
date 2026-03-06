
// src/controllers/adminPermissionController.ts
import { Request, Response } from 'express';
import { AdminPermissionService } from './admin-permission.service';
import { AdminLevel, Permission } from '../../types/permissions';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { AppError } from '../core/errors/AppError';

const adminPermissionService = new AdminPermissionService();

/**
 * @desc    List all admins (Super admin only)
 * @route   GET /api/admin/admins
 * @access  Private/Super Admin
 */
export const listAdmins = catchAsync(async (req: Request, res: Response) => {
  const page = Number((req.query.page as string)) || 1;
  const limit = Number((req.query.limit as string)) || 10;
  const adminLevel = (req.query.adminLevel as string) ? Number((req.query.adminLevel as string)) : undefined;
  const search = (req.query.search as string) || undefined;
  const includeDeleted = (req.query.query as string) === 'true';

  const result = await adminPermissionService.listAdmins(
    {
      adminLevel,
      search,
      includeDeleted,
    },
    page,
    limit
  );

  res.status(200).json(ApiResponse.success("Admins listed successfully", result));
});

/**
 * @desc    Get admin by ID (Super admin only)
 * @route   GET /api/admin/admins/:id
 * @access  Private/Super Admin
 */
export const getAdminById = catchAsync(async (req: Request, res: Response) => {
  const adminId = req.params.id as string;
  const admin = await adminPermissionService.getAdminById(adminId as string);

  if (!admin) {
    throw new AppError('Admin not found', 404);
  }

  res.status(200).json(ApiResponse.success("Admin fetched successfully", {
    admin: {
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      phone: admin.phone,
      role: admin.role,
      adminLevel: admin.adminLevel,
      permissions: admin.permissions || [],
      isDeleted: admin.isDeleted || false,
      deletedAt: admin.deletedAt || null,
      createdAt: admin.createdAt,
    }
  }));
});

/**
 * @desc    Update admin permissions and level (Super admin only)
 * @route   PUT /api/admin/admins/:id/permissions
 * @access  Private/Super Admin
 */
export const updateAdminPermissions = catchAsync(async (req: Request, res: Response) => {
  const currentSuperAdminId = (req as any).user?._id?.toString();
  if (!currentSuperAdminId) {
    throw new AppError('Not authorized', 401);
  }

  const targetAdminId = req.params.id as string;
  const { adminLevel, permissions } = req.body;

  // Validate adminLevel if provided
  if (adminLevel !== undefined && !Object.values(AdminLevel).includes(adminLevel)) {
    throw new AppError('Invalid admin level', 400);
  }

  // Validate permissions if provided
  if (permissions !== undefined) {
    if (!Array.isArray(permissions)) {
      throw new AppError('Permissions must be an array', 400);
    }
    const validPermissions = Object.values(Permission);
    const invalidPermissions = permissions.filter((p: string) => !validPermissions.includes(p as Permission));
    if (invalidPermissions.length > 0) {
      throw new AppError(`Invalid permissions: ${invalidPermissions.join(', ')}`, 400);
    }
  }

  const updatedAdmin = await adminPermissionService.updateAdminPermissions(
    targetAdminId,
    currentSuperAdminId,
    {
      adminLevel,
      permissions,
    }
  );

  res.status(200).json(ApiResponse.success('Admin permissions updated successfully', {
    admin: {
      _id: updatedAdmin._id,
      name: updatedAdmin.name,
      email: updatedAdmin.email,
      phone: updatedAdmin.phone,
      role: updatedAdmin.role,
      adminLevel: updatedAdmin.adminLevel,
      permissions: updatedAdmin.permissions || [],
    }
  }));
});

/**
 * @desc    Grant permission to admin (Super admin only)
 * @route   POST /api/admin/admins/:id/permissions/grant
 * @access  Private/Super Admin
 */
export const grantPermission = catchAsync(async (req: Request, res: Response) => {
  const currentSuperAdminId = (req as any).user?._id?.toString();
  if (!currentSuperAdminId) {
    throw new AppError('Not authorized', 401);
  }

  const targetAdminId = req.params.id as string;
  const { permission } = req.body;

  if (!permission || !Object.values(Permission).includes(permission)) {
    throw new AppError('Invalid permission', 400);
  }

  const updatedAdmin = await adminPermissionService.grantPermission(
    targetAdminId,
    currentSuperAdminId,
    permission as Permission
  );

  res.status(200).json(ApiResponse.success(`Permission ${permission} granted successfully`, {
    admin: {
      _id: updatedAdmin._id,
      name: updatedAdmin.name,
      email: updatedAdmin.email,
      adminLevel: updatedAdmin.adminLevel,
      permissions: updatedAdmin.permissions || [],
    }
  }));
});

/**
 * @desc    Revoke permission from admin (Super admin only)
 * @route   POST /api/admin/admins/:id/permissions/revoke
 * @access  Private/Super Admin
 */
export const revokePermission = catchAsync(async (req: Request, res: Response) => {
  const currentSuperAdminId = (req as any).user?._id?.toString();
  if (!currentSuperAdminId) {
    throw new AppError('Not authorized', 401);
  }

  const targetAdminId = req.params.id as string;
  const { permission } = req.body;

  if (!permission || !Object.values(Permission).includes(permission)) {
    throw new AppError('Invalid permission', 400);
  }

  const updatedAdmin = await adminPermissionService.revokePermission(
    targetAdminId,
    currentSuperAdminId,
    permission as Permission
  );

  res.status(200).json(ApiResponse.success(`Permission ${permission} revoked successfully`, {
    admin: {
      _id: updatedAdmin._id,
      name: updatedAdmin.name,
      email: updatedAdmin.email,
      adminLevel: updatedAdmin.adminLevel,
      permissions: updatedAdmin.permissions || [],
    }
  }));
});
