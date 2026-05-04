
// src/controllers/userController.ts
import { Request, Response } from "express";
import { UserService } from "./user.service";
import { AddressService } from "./address.service";
import { UserRole } from "./models/user.model";
import { catchAsync } from "../core/utils/catchAsync";
import { AppError } from "../core/errors/AppError";
import { ApiResponse } from "../core/utils/response.util";

const userService = new UserService();
const addressService = new AddressService();

/**
 * @desc    Get current user profile
 * @route   GET /api/users/profile
 * @access  Private
 */
export const getUserProfile = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user?._id;
  const user = await userService.findById(userId);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Get user's addresses
  const addresses = await addressService.getUserAddresses(userId);

  res.status(200).json(ApiResponse.success("User profile fetched successfully", {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    addresses: addresses,
    hasPassword: !!user.password,
    adminLevel: user.role === UserRole.ADMIN ? user.adminLevel : undefined,
    permissions: user.role === UserRole.ADMIN ? user.permissions : undefined,
  }));
});

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateUserProfile = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user?._id;
  const updatedUser = await userService.updateProfile(userId, req.body as any);

  res.status(200).json(ApiResponse.success("Profile updated successfully", {
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    phone: updatedUser.phone,
    role: updatedUser.role,
  }));
});

export const changePassword = catchAsync(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    throw new AppError("Current and new password are required", 400);
  }

  const userId = (req as any).user?._id;
  const isMatch = await userService.verifyUserPassword(userId, currentPassword);

  if (!isMatch) {
    throw new AppError("Current password is incorrect", 400);
  }

  await userService.updatePassword(userId, newPassword);
  res.status(200).json(ApiResponse.success("Password updated successfully"));
});

export const deleteUserAccount = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user?._id;
  if (!userId) {
    throw new AppError("Not authorized", 401);
  }

  const { password } = req.body;
  if (!password) {
    throw new AppError("Password is required to delete your account", 400);
  }

  const isPasswordValid = await userService.verifyUserPassword(userId, password);
  if (!isPasswordValid) {
    throw new AppError("Password is incorrect", 400);
  }

  await userService.deleteUser(userId);
  res.status(200).json(ApiResponse.success("Your account has been permanently deleted."));
});

/**
 * @desc    Add new address
 * @route   POST /api/users/profile/address
 * @access  Private
 */
export const addAddress = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const addresses = await addressService.addAddress(userId, req.body as any);

  res.status(201).json(ApiResponse.created("Address added successfully", { addresses }));
});

/**
 * @desc    Update address
 * @route   PUT /api/users/profile/address/:id
 * @access  Private
 */
export const updateAddress = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const addressId = req.params.id as string;
  const addresses = await addressService.updateAddress(userId, addressId, req.body as any);

  res.status(200).json(ApiResponse.success("Address updated successfully", { addresses }));
});

/**
 * @desc    Delete address
 * @route   DELETE /api/users/profile/address/:id
 * @access  Private
 */
export const deleteAddress = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const addressId = req.params.id as string;
  const addresses = await addressService.deleteAddress(userId, addressId);

  res.status(200).json(ApiResponse.success("Address deleted successfully", { addresses }));
});

/**
 * @desc    Set default address
 * @route   PUT /api/users/profile/address/:id/default
 * @access  Private
 */
export const setDefaultAddress = catchAsync(async (req: Request, res: Response) => {
  const userId = (req as any).user._id;
  const addressId = req.params.id as string;
  const addresses = await addressService.setDefaultAddress(userId, addressId);

  res.status(200).json(ApiResponse.success("Default address set successfully", { addresses }));
});

/**
 * @desc    List all users (Admin only)
 * @route   GET /api/users
 * @access  Private/Admin
 */
export const listUsers = catchAsync(async (req: Request, res: Response) => {
  // Query parameters are validated and transformed by Zod middleware
  const page = ((req.query.page as string) as unknown as number) || 1;
  const limit = ((req.query.limit as string) as unknown as number) || 10;
  const { page: p, limit: l, ...filters } = req.query as any;

  // Business logic validation: mutually exclusive filters
  if (filters.includeDeleted && filters.onlyDeleted) {
    throw new AppError('Cannot use both includeDeleted and onlyDeleted. Use only one.', 400);
  }

  // Business logic validation: date range
  if (filters.createdFrom && filters.createdTo) {
    const fromDate = new Date(filters.createdFrom);
    const toDate = new Date(filters.createdTo);
    if (fromDate > toDate) {
      throw new AppError('createdFrom date must be before or equal to createdTo date', 400);
    }
  }

  const result = await userService.listUsers(
    filters,
    page,
    limit,
    filters.sortBy || 'createdAt',
    filters.sortOrder || 'desc'
  );

  res.status(200).json(ApiResponse.success("Users listed successfully", result));
});

/**
 * @desc    Get user by ID (Admin only)
 * @route   GET /api/users/:id
 * @access  Private/Admin
 */
export const getUserById = catchAsync(async (req: Request, res: Response) => {
  const userId = req.params.id as string;
  const user = await userService.getUserByIdForAdmin(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.status(200).json(ApiResponse.success("User fetched successfully", { user }));
});

/**
 * @desc    Update user role (Admin only)
 * @route   PUT /api/users/:id/role
 * @access  Private/Admin
 */
export const updateUserRole = catchAsync(async (req: Request, res: Response) => {
  const currentAdminId = (req as any).user?._id?.toString();
  if (!currentAdminId) {
    throw new AppError("Not authorized", 401);
  }

  const { role, adminLevel, adminRoleId } = req.body;
  const targetUserId = req.params.id as string;

  const updatedUser = await userService.updateUserRole(
    targetUserId,
    role,
    currentAdminId,
    adminLevel,
    adminRoleId
  );

  res.status(200).json(ApiResponse.success("User role updated successfully", { user: updatedUser }));
});

/**
 * @desc    Delete user (Admin only)
 * @route   DELETE /api/users/:id
 * @access  Private/Admin
 */
export const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const currentAdminId = (req as any).user?._id?.toString();
  if (!currentAdminId) {
    throw new AppError("Not authorized", 401);
  }

  const targetUserId = req.params.id as string;
  const hardDelete = (req.query.query as string) as unknown as boolean | undefined;

  await userService.deleteUserForAdmin(targetUserId, currentAdminId, hardDelete);

  res.status(200).json(ApiResponse.success(hardDelete ? "User permanently deleted" : "User deleted successfully (soft delete)"));
});

/**
 * @desc    Restore deleted user (Admin only)
 * @route   POST /api/users/:id/restore
 * @access  Private/Admin
 */
export const restoreUser = catchAsync(async (req: Request, res: Response) => {
  const targetUserId = req.params.id as string;
  const restoredUser = await userService.restoreUser(targetUserId);

  res.status(200).json(ApiResponse.success("User restored successfully", { user: restoredUser }));
});