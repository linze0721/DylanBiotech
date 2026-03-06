import { Request, Response } from 'express';
import { AdminRoleService } from './admin-role.service';
import { catchAsync } from '../core/utils/catchAsync';
import { ApiResponse } from '../core/utils/response.util';
import { AppError } from '../core/errors/AppError';
import UserModel from '../users/models/user.model';
import { Permission } from '../../types/permissions';

const adminRoleService = new AdminRoleService();

/**
 * @desc    Get all admin roles
 * @route   GET /api/admin/roles
 * @access  Private/Super Admin
 */
export const getRoles = catchAsync(async (req: Request, res: Response) => {
    const roles = await adminRoleService.getRoles();
    res.status(200).json(ApiResponse.success('Roles fetched successfully', { roles }));
});

/**
 * @desc    Get admin role by ID
 * @route   GET /api/admin/roles/:id
 * @access  Private/Super Admin
 */
export const getRoleById = catchAsync(async (req: Request, res: Response) => {
    const role = await adminRoleService.getRoleById(req.params.id as string);
    if (!role) {
        throw new AppError('Role not found', 404);
    }
    res.status(200).json(ApiResponse.success('Role fetched successfully', { role }));
});

/**
 * @desc    Create a new admin role
 * @route   POST /api/admin/roles
 * @access  Private/Super Admin
 */
export const createRole = catchAsync(async (req: Request, res: Response) => {
    const { name, description, permissions } = req.body;

    if (!name) {
        throw new AppError('Role name is required', 400);
    }

    try {
        const role = await adminRoleService.createRole({ name, description, permissions });
        res.status(201).json(ApiResponse.success('Role created successfully', { role }));
    } catch (error: any) {
        throw new AppError(error.message, 400);
    }
});

/**
 * @desc    Update an admin role
 * @route   PUT /api/admin/roles/:id
 * @access  Private/Super Admin
 */
export const updateRole = catchAsync(async (req: Request, res: Response) => {
    const { name, description, permissions } = req.body;

    try {
        const role = await adminRoleService.updateRole(req.params.id as string, { name, description, permissions });
        if (!role) {
            throw new AppError('Role not found', 404);
        }
        res.status(200).json(ApiResponse.success('Role updated successfully', { role }));
    } catch (error: any) {
        throw new AppError(error.message, 400);
    }
});

/**
 * @desc    Delete an admin role
 * @route   DELETE /api/admin/roles/:id
 * @access  Private/Super Admin
 */
export const deleteRole = catchAsync(async (req: Request, res: Response) => {
    try {
        // Check if role is assigned to any users
        const usersWithRole = await UserModel.countDocuments({ adminRoleId: req.params.id as string });
        if (usersWithRole > 0) {
            throw new AppError(`Cannot delete role because it is assigned to ${usersWithRole} users`, 400);
        }

        const deleted = await adminRoleService.deleteRole(req.params.id as string);
        if (!deleted) {
            throw new AppError('Role not found', 404);
        }
        res.status(200).json(ApiResponse.success('Role deleted successfully'));
    } catch (error: any) {
        throw new AppError(error.message, 400);
    }
});

/**
 * @desc    Get all available permissions list
 * @route   GET /api/admin/permissions
 * @access  Private/Super Admin
 */
export const getPermissions = catchAsync(async (req: Request, res: Response) => {
    const permissionsList = Object.values(Permission);
    res.status(200).json(ApiResponse.success('Permissions fetched successfully', { permissions: permissionsList }));
});
