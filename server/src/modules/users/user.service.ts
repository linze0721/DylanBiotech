// src/services/UserService.ts
import { IUser, UserRole } from "./models/user.model";
import { AdminLevel, DEFAULT_PERMISSIONS } from "../../types/permissions";
import { UserRepository } from "./user.repository";
import { AppError } from "../core/errors/AppError";

import { Permission } from "../../types/permissions";

export interface CreateUserInput {
  name: string;
  email?: string;
  phone?: string;
  password?: string;
  avatar?: string;
  role?: UserRole;
  adminLevel?: AdminLevel;
  permissions?: Permission[];
}

export interface UpdateProfileInput {
  name?: string;
  email?: string;
  avatar?: string;
}

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async create(input: CreateUserInput): Promise<IUser> {
    return await this.userRepository.create(input);
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return await this.userRepository.findByEmail(email);
  }

  async findByPhone(phone: string): Promise<IUser | null> {
    return await this.userRepository.findByPhone(phone);
  }

  async findById(id: string): Promise<IUser | null> {
    return await this.userRepository.findById(id);
  }

  /**
   * Get user by ID for admin (excludes password)
   * @param id - User ID
   */
  async getUserByIdForAdmin(id: string): Promise<Omit<IUser, 'password'> | null> {
    const user = await this.userRepository.findById(id, '-password', { lean: true });
    return user as Omit<IUser, 'password'> | null;
  }

  async updatePassword(userId: string, newPassword: string): Promise<void> {
    const user = await this.findById(userId);
    if (!user) throw new AppError("User not found", 404);
    user.password = newPassword; // UserModel should hash on save
    await user.save();
  }

  async updateProfile(
    userId: string,
    data: UpdateProfileInput
  ): Promise<IUser> {
    const user = await this.findById(userId);
    if (!user) throw new AppError("User not found", 404);
    Object.assign(user, data);
    return await user.save();
  }

  async deleteUser(userId: string): Promise<void> {
    const result = await this.userRepository.delete(userId);
    if (!result) {
      throw new AppError("User not found", 404);
    }
    // Note: detailed cascade deletion (orders, reviews, etc.) is complex and business-logic specific.
    // For now, we rely on soft-deletes or manual cleanup. 
    // If strict data cleaning is needed, implement a `cleanupUserData(userId)` method service-wide.
  }

  async verifyUserPassword(userId: string, password: string): Promise<boolean> {
    const user = await this.findById(userId);
    if (!user || !user.password) return false;
    return await user.matchPassword(password);
  }

  /**
   * Count the number of admin users in the system (excluding deleted)
   */
  async countAdmins(): Promise<number> {
    return await this.userRepository.findAdmins();
  }

  /**
   * Delete user (admin only) - soft delete by default
   * @param userId - The ID of the user to delete
   * @param currentAdminId - The ID of the admin making the change (to prevent self-deletion)
   * @param hardDelete - If true, permanently delete. If false, soft delete (default: false)
   */
  async deleteUserForAdmin(
    userId: string,
    currentAdminId: string,
    hardDelete: boolean = false
  ): Promise<void> {
    // Find the target user
    const user = await this.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Check if user is already deleted (for soft delete)
    if (!hardDelete && user.isDeleted) {
      throw new AppError('User is already deleted', 400);
    }

    // Prevent admin from deleting themselves
    if (userId === currentAdminId) {
      throw new AppError('Cannot delete your own account', 403);
    }

    // If deleting an admin, check if this is the last admin
    if (user.role === UserRole.ADMIN) {
      const adminCount = await this.countAdmins();
      if (adminCount <= 1) {
        throw new AppError('Cannot delete the last admin in the system', 400);
      }
    }

    if (hardDelete) {
      // Permanent deletion
      await this.userRepository.delete(userId);
      // Note: Cascade delete for related data should be handled here if strict cleanup is required in future.
    } else {
      // Soft delete - mark as deleted
      user.isDeleted = true;
      user.deletedAt = new Date();
      await user.save();
    }
  }

  /**
   * Restore a soft-deleted user (admin only)
   * @param userId - The ID of the user to restore
   */
  async restoreUser(userId: string): Promise<IUser> {
    const user = await this.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (!user.isDeleted) {
      throw new AppError('User is not deleted', 400);
    }

    user.isDeleted = false;
    user.deletedAt = undefined;
    return await user.save();
  }

  /**
   * List all users with pagination, filtering, and sorting (admin only)
   * @param filters - Filter options (role, search, date range, etc.)
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 10)
   * @param sortBy - Field to sort by (default: 'createdAt')
   * @param sortOrder - Sort order: 'asc' or 'desc' (default: 'desc')
   */
  async listUsers(
    filters: {
      role?: UserRole;
      search?: string;
      includeDeleted?: boolean;
      onlyDeleted?: boolean;
      createdFrom?: string; // ISO date string
      createdTo?: string; // ISO date string
      hasPhone?: boolean;
    } = {},
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder: 'asc' | 'desc' = 'desc'
  ): Promise<{
    users: Array<Omit<IUser, 'password'>>;
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;
    const query: any = {};

    // Handle deleted users filter
    if (filters.onlyDeleted) {
      // Show only deleted users
      query.isDeleted = true;
    } else if (filters.includeDeleted) {
      // Show all users (including deleted)
      // No filter on isDeleted
    } else {
      // Exclude deleted users by default
      query.isDeleted = { $ne: true };
    }

    // Filter by role
    if (filters.role) {
      query.role = filters.role;
    }

    // Filter by phone existence
    if (filters.hasPhone !== undefined) {
      if (filters.hasPhone) {
        // Users with phone number
        query.$and = query.$and || [];
        query.$and.push({
          phone: { $exists: true, $ne: null },
        });
        query.$and.push({
          phone: { $ne: '' },
        });
      } else {
        // Users without phone number
        const phoneCondition = {
          $or: [
            { phone: { $exists: false } },
            { phone: null },
            { phone: '' },
          ],
        };
        if (query.$and) {
          query.$and.push(phoneCondition);
        } else {
          query.$and = [phoneCondition];
        }
      }
    }

    // Date range filter (createdAt)
    if (filters.createdFrom || filters.createdTo) {
      query.createdAt = {};
      if (filters.createdFrom) {
        const fromDate = new Date(filters.createdFrom);
        if (!isNaN(fromDate.getTime())) {
          query.createdAt.$gte = fromDate;
        }
      }
      if (filters.createdTo) {
        const toDate = new Date(filters.createdTo);
        if (!isNaN(toDate.getTime())) {
          // Set to end of day
          toDate.setHours(23, 59, 59, 999);
          query.createdAt.$lte = toDate;
        }
      }
      // If date range is invalid, remove the filter
      if (Object.keys(query.createdAt).length === 0) {
        delete query.createdAt;
      }
    }

    // Enhanced search - searches across multiple fields including user ID
    if (filters.search) {
      const searchTerm = filters.search.trim();
      const searchConditions: any[] = [
        { name: { $regex: searchTerm, $options: 'i' } },
        { email: { $regex: searchTerm, $options: 'i' } },
        { phone: { $regex: searchTerm, $options: 'i' } },
      ];

      // If search term looks like a MongoDB ObjectId, include it in search
      if (/^[0-9a-fA-F]{24}$/.test(searchTerm)) {
        searchConditions.push({ _id: searchTerm });
      }

      // Combine search conditions with $or
      if (searchConditions.length > 0) {
        const searchCondition = { $or: searchConditions };
        if (query.$and) {
          query.$and.push(searchCondition);
        } else {
          query.$and = [searchCondition];
        }
      }
    }

    // Build sort object
    const sort: any = {};
    if (sortBy) {
      sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
    } else {
      sort.createdAt = -1;
    }

    // Execute query
    const users = await this.userRepository.findAll(query, '-password', {
      sort,
      skip,
      limit,
      lean: true
    });

    const total = await this.userRepository.count(query);

    return {
      users: users as Array<Omit<IUser, 'password'>>,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Update a user's role (admin only)
   * @param userId - The ID of the user whose role to update
   * @param newRole - The new role
   * @param currentAdminId - The ID of the admin making the change (to prevent self-demotion)
   * @param adminLevel - Optional admin level (only when promoting to admin)
   */
  async updateUserRole(
    userId: string,
    newRole: UserRole,
    currentAdminId: string,
    adminLevel?: AdminLevel,
    adminRoleId?: string
  ): Promise<IUser> {
    // Validate role value
    if (newRole !== UserRole.USER && newRole !== UserRole.ADMIN) {
      throw new AppError('Invalid role. Must be "user" or "admin"', 400);
    }

    // Find the target user
    const user = await this.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Prevent admin from changing their own role
    if (userId === currentAdminId) {
      throw new AppError('Cannot change your own role', 403);
    }

    // If demoting from admin, check if this is the last super admin
    if (user.role === UserRole.ADMIN && newRole === UserRole.USER) {
      if (user.adminLevel === AdminLevel.SUPER_ADMIN) {
        const { AdminPermissionService } = await import('../admin/admin-permission.service');
        const adminPermissionService = new AdminPermissionService();
        const superAdminCount = await adminPermissionService.countSuperAdmins();
        if (superAdminCount <= 1) {
          throw new AppError('Cannot demote the last super admin in the system', 400);
        }
      }
      const adminCount = await this.countAdmins();
      if (adminCount <= 1) {
        throw new AppError('Cannot demote the last admin in the system', 400);
      }
    }

    // Update the role
    user.role = newRole;

    // If promoting to admin, set default admin level and permissions
    if (newRole === UserRole.ADMIN) {
      const level = adminLevel || AdminLevel.ADMIN;
      user.adminLevel = level;

      // Set default permissions for the level
      if (DEFAULT_PERMISSIONS[level]) {
        user.permissions = DEFAULT_PERMISSIONS[level];
      }
      // Assign custom AdminRole if provided
      if (adminRoleId) {
        // Here we use any since mongoose Types.ObjectId cast can be finicky without explicit mongoose import, 
        // but it works directly in assignment with strings generally.
        user.adminRoleId = adminRoleId as any;
      } else {
        user.adminRoleId = undefined;
      }
    } else {
      // If demoting to user, clear admin-specific fields
      user.adminLevel = undefined;
      user.permissions = [];
      user.adminRoleId = undefined;
    }

    return await user.save();
  }
}


