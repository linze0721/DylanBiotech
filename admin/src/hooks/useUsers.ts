import { useState, useEffect, useCallback } from 'react';
import {
    listUsers,
    getUserById,
    updateUserRole,
    deleteUser,
    restoreUser,
    type User,
} from '../services/userApi';
import { listRoles, type AdminRole } from '../services/roleApi';
import { useAuth } from '../context/AuthContext';
import type { AdminLevel } from '../services/adminApi';

export const ADMIN_LEVEL_LABELS: Record<AdminLevel, string> = {
    1: 'Moderator',
    2: 'Admin',
    3: 'Super Admin',
};

export function useUsers() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    // Filters
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<'user' | 'admin' | ''>('');
    const [deletedFilter, setDeletedFilter] = useState<'all' | 'active' | 'deleted'>('active');
    const [hasPhoneFilter, setHasPhoneFilter] = useState<boolean | ''>('');
    const [createdFrom, setCreatedFrom] = useState('');
    const [createdTo, setCreatedTo] = useState('');
    const [sortBy, setSortBy] = useState<'name' | 'email' | 'createdAt' | 'role' | 'deletedAt'>('createdAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // Dialogs
    const [viewDialogOpen, setViewDialogOpen] = useState(false);
    const [roleDialogOpen, setRoleDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [restoreDialogOpen, setRestoreDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [newRole, setNewRole] = useState<'user' | 'admin'>('user');
    const [newAdminLevel, setNewAdminLevel] = useState<AdminLevel>(2);
    const [newAdminRoleId, setNewAdminRoleId] = useState<string>('');
    const [availableRoles, setAvailableRoles] = useState<AdminRole[]>([]);
    const [rolesLoading, setRolesLoading] = useState(false);
    const [hardDelete, setHardDelete] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);

    // Check permissions
    const canViewUsers = currentUser?.permissions?.includes('view_users') || currentUser?.adminLevel === 3;
    const canManageUsers = currentUser?.permissions?.includes('manage_users') || currentUser?.adminLevel === 3;
    const canDeleteUsers = currentUser?.permissions?.includes('delete_users') || currentUser?.adminLevel === 3;
    const canManageRoles = currentUser?.permissions?.includes('manage_user_roles') || currentUser?.adminLevel === 3;

    const loadUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await listUsers({
                page,
                limit: 10,
                role: roleFilter || undefined,
                search: search || undefined,
                includeDeleted: deletedFilter === 'all',
                onlyDeleted: deletedFilter === 'deleted',
                createdFrom: createdFrom || undefined,
                createdTo: createdTo || undefined,
                hasPhone: hasPhoneFilter !== '' ? hasPhoneFilter : undefined,
                sortBy,
                sortOrder,
            });
            setUsers(response.users);
            setTotalPages(response.totalPages);
            setTotal(response.total);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load users';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    }, [page, roleFilter, search, deletedFilter, createdFrom, createdTo, hasPhoneFilter, sortBy, sortOrder]);

    useEffect(() => {
        if (canViewUsers) {
            loadUsers();
        } else {
            setError('Access denied. You do not have permission to view users.');
            setLoading(false);
        }
    }, [loadUsers, canViewUsers]);

    // Fetch roles if user can manage roles
    const fetchRoles = useCallback(async () => {
        try {
            setRolesLoading(true);
            const res = await listRoles();
            setAvailableRoles(res.roles);
        } catch (err) {
            console.error('Failed to fetch admin roles', err);
        } finally {
            setRolesLoading(false);
        }
    }, []);

    useEffect(() => {
        if (canManageRoles) {
            fetchRoles();
        }
    }, [canManageRoles, fetchRoles]);

    const handleViewUser = async (userId: string) => {
        try {
            const response = await getUserById(userId);
            setSelectedUser(response.user);
            setViewDialogOpen(true);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load user details';
            setError(errorMessage);
        }
    };

    const handleOpenRoleDialog = (user: User) => {
        setSelectedUser(user);
        setNewRole(user.role);
        setNewAdminLevel(user.adminLevel || 2);
        setNewAdminRoleId(user.adminRoleId || '');
        setRoleDialogOpen(true);
    };

    const handleOpenDeleteDialog = (user: User) => {
        setSelectedUser(user);
        setHardDelete(false);
        setDeleteDialogOpen(true);
    };

    const handleOpenRestoreDialog = (user: User) => {
        setSelectedUser(user);
        setRestoreDialogOpen(true);
    };

    const handleUpdateRole = async () => {
        if (!selectedUser) return;

        try {
            setActionLoading(true);
            setError(null);

            // Only send adminRoleId if it's set and we are promoting to admin
            // Wait, we still send adminLevel just in case for older compatibility, but prefer adminRoleId.
            await updateUserRole(selectedUser._id, {
                role: newRole,
                adminLevel: newRole === 'admin' ? newAdminLevel : undefined,
                adminRoleId: newRole === 'admin' && newAdminRoleId ? newAdminRoleId : undefined,
            });

            const roleInfo = newRole === 'admin' ?
                (newAdminRoleId ? ` with selected role` : ` (${ADMIN_LEVEL_LABELS[newAdminLevel]})`) : '';

            setSuccess(`User role updated to ${newRole}${roleInfo}`);
            setRoleDialogOpen(false);
            await loadUsers();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update user role';
            setError(errorMessage);
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteUser = async () => {
        if (!selectedUser) return;

        try {
            setActionLoading(true);
            setError(null);
            await deleteUser(selectedUser._id, hardDelete);
            setSuccess(hardDelete ? 'User permanently deleted' : 'User deleted successfully');
            setDeleteDialogOpen(false);
            await loadUsers();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to delete user';
            setError(errorMessage);
        } finally {
            setActionLoading(false);
        }
    };

    const handleRestoreUser = async () => {
        if (!selectedUser) return;

        try {
            setActionLoading(true);
            setError(null);
            await restoreUser(selectedUser._id);
            setSuccess('User restored successfully');
            setRestoreDialogOpen(false);
            await loadUsers();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to restore user';
            setError(errorMessage);
        } finally {
            setActionLoading(false);
        }
    };

    const handleFilterReset = () => {
        setSearch('');
        setRoleFilter('');
        setDeletedFilter('active');
        setHasPhoneFilter('');
        setCreatedFrom('');
        setCreatedTo('');
        setSortBy('createdAt');
        setSortOrder('desc');
        setPage(1);
    };

    return {
        // State
        users,
        loading,
        error,
        setError,
        success,
        setSuccess,
        total,
        totalPages,
        page,
        setPage,

        // Filters
        search,
        setSearch,
        roleFilter,
        setRoleFilter,
        deletedFilter,
        setDeletedFilter,
        hasPhoneFilter,
        setHasPhoneFilter,
        createdFrom,
        setCreatedFrom,
        createdTo,
        setCreatedTo,
        sortBy,
        setSortBy,
        sortOrder,
        setSortOrder,
        handleFilterReset,

        // Dialog State
        viewDialogOpen,
        setViewDialogOpen,
        roleDialogOpen,
        setRoleDialogOpen,
        deleteDialogOpen,
        setDeleteDialogOpen,
        restoreDialogOpen,
        setRestoreDialogOpen,
        selectedUser,
        newRole,
        setNewRole,
        newAdminLevel,
        setNewAdminLevel,
        newAdminRoleId,
        setNewAdminRoleId,
        availableRoles,
        rolesLoading,
        hardDelete,
        setHardDelete,
        actionLoading,

        // Permissions
        canViewUsers,
        canManageUsers,
        canDeleteUsers,
        canManageRoles,

        // Actions
        handleViewUser,
        handleOpenRoleDialog,
        handleOpenDeleteDialog,
        handleOpenRestoreDialog,
        handleUpdateRole,
        handleDeleteUser,
        handleRestoreUser,
    };
}
