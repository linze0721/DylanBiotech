import { DataTable, Button, ActionButton } from '@dylan/ui';
import {
  FiUser as Person,
  FiShield as AdminPanelSettings,
  FiPhone as Phone,
  FiPhoneOff as PhoneDisabled,
  FiCalendar as CalendarToday,
  FiFilter as FilterList
} from 'react-icons/fi';

import type { AdminLevel } from '../../services/adminApi';

import AdminPageHeader from '../../components/common/AdminPageHeader';
import AdminSearchInput from '../../components/common/AdminSearchInput';
import AdminFilterSelect from '../../components/common/AdminFilterSelect';
import { useUsers, ADMIN_LEVEL_LABELS } from '../../hooks/useUsers';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

// Simple Modal Component
function Modal({ isOpen, onClose, title, children, footer }: ModalProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-xl border border-border-subtle shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
          <h3 className="text-lg font-bold text-text-primary">{title}</h3>
          <Button variant="ghost" onClick={onClose} className="text-text-secondary hover:text-text-primary min-h-0 h-auto p-1 border-none">
            <span className="text-2xl">×</span>
          </Button>
        </div>
        <div className="p-6">
          {children}
        </div>
        {footer && (
          <div className="px-6 py-4 bg-surface-highlight border-t border-border-subtle flex justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Users() {
  const {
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
  } = useUsers();

  if (!canViewUsers) {
    return (
      <div className="p-4 text-center">
        <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
          Access denied. You do not have permission to view users.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Users Management"
        description="Manage users, roles, and permissions"
        action={
          <Button
            variant="ghost"
            onClick={handleFilterReset}
            leftIcon={<FilterList className="text-lg" />}
            className="border border-border-subtle hover:bg-surface-highlight text-text-secondary"
          >
            Reset Filters
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 flex items-center justify-between">
          <span className="text-red-700">{error}</span>
          <Button variant="ghost" onClick={() => setError(null)} className="text-red-700 hover:text-red-900 min-h-0 h-auto p-0 border-none">×</Button>
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 flex items-center justify-between">
          <span className="text-green-700">{success}</span>
          <Button variant="ghost" onClick={() => setSuccess(null)} className="text-green-700 hover:text-green-900 min-h-0 h-auto p-0 border-none">×</Button>
        </div>
      )}

      <div className="bg-surface rounded-xl border border-border-subtle shadow-sm p-4">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-4">
          <div className="md:col-span-1 lg:col-span-2">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search users..."
              sx={{ width: '100%' }}
            />
          </div>
          <AdminFilterSelect
            value={roleFilter}
            label="Role"
            onChange={(value) => setRoleFilter(value as 'user' | 'admin' | '')}
            options={[
              { value: '', label: 'All Roles' },
              { value: 'user', label: 'User' },
              { value: 'admin', label: 'Admin' },
            ]}
            fullWidth
          />
          <AdminFilterSelect
            value={deletedFilter}
            label="Status"
            onChange={(value) => setDeletedFilter(value as 'all' | 'active' | 'deleted')}
            options={[
              { value: 'all', label: 'All' },
              { value: 'active', label: 'Active' },
              { value: 'deleted', label: 'Deleted' },
            ]}
            fullWidth
          />
          <AdminFilterSelect
            value={hasPhoneFilter === '' ? '' : hasPhoneFilter.toString()}
            label="Phone"
            onChange={(value) => setHasPhoneFilter(value === '' ? '' : value === 'true')}
            options={[
              { value: '', label: 'All' },
              { value: 'true', label: 'Has Phone' },
              { value: 'false', label: 'No Phone' },
            ]}
            fullWidth
          />
          <AdminFilterSelect
            value={sortBy}
            label="Sort By"
            onChange={(value) => setSortBy(value as 'name' | 'email' | 'createdAt' | 'role' | 'deletedAt')}
            options={[
              { value: 'createdAt', label: 'Created Date' },
              { value: 'name', label: 'Name' },
              { value: 'email', label: 'Email' },
              { value: 'role', label: 'Role' },
            ]}
            fullWidth
          />
          <AdminFilterSelect
            value={sortOrder}
            label="Order"
            onChange={(value) => setSortOrder(value as 'asc' | 'desc')}
            options={[
              { value: 'desc', label: 'Descending' },
              { value: 'asc', label: 'Ascending' },
            ]}
            fullWidth
          />
        </div>

        <div className="block h-px bg-border-subtle w-full my-4"></div>

        {/* Stats pills */}
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-lg border border-primary/20 text-sm font-medium">
            Total: {total}
          </span>
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-surface-highlight text-text-secondary rounded-lg border border-border-subtle text-sm">
            <Person className="text-lg" />
            Users: {users.filter(u => u.role === 'user').length}
          </span>
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-surface-highlight text-text-secondary rounded-lg border border-border-subtle text-sm">
            <AdminPanelSettings className="text-lg" />
            Admins: {users.filter(u => u.role === 'admin').length}
          </span>
        </div>
      </div>

      <DataTable
        columns={[
          {
            key: 'name',
            label: 'Name',
            render: (user: any) => (
              <div className="flex items-center gap-2">
                {user.role === 'admin' ? (
                  <AdminPanelSettings className="text-primary" />
                ) : (
                  <Person className="text-text-secondary" />
                )}
                <span className="font-medium text-text-primary">{user.name}</span>
              </div>
            ),
          },
          {
            key: 'email',
            label: 'Email',
            render: (user: any) => <span className="text-text-secondary">{user.email || 'N/A'}</span>,
          },
          {
            key: 'phone',
            label: 'Phone',
            render: (user: any) => user.phone ? (
              <div className="flex items-center gap-1 text-green-600">
                <Phone fontSize="small" />
                <span className="text-sm">{user.phone}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-text-secondary opacity-50">
                <PhoneDisabled fontSize="small" />
                <span className="text-xs">No phone</span>
              </div>
            ),
          },
          {
            key: 'role',
            label: 'Role',
            render: (user: any) => user.role === 'admin' ? (
              <span className="badge badge-primary">
                {user.adminRoleId && availableRoles.length > 0
                  ? (availableRoles.find((r: any) => r._id === user.adminRoleId)?.name || 'Admin')
                  : (user.adminLevel ? ADMIN_LEVEL_LABELS[user.adminLevel as AdminLevel] : 'Admin')
                }
              </span>
            ) : (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">User</span>
            ),
          },
          {
            key: 'createdAt',
            label: 'Created',
            render: (user: any) => (
              <div className="flex items-center gap-1 text-text-secondary">
                <CalendarToday fontSize="small" />
                <span>{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            ),
          },
          {
            key: 'status',
            label: 'Status',
            render: (user: any) => (
              <span className={`badge ${user.isDeleted ? 'badge-error' : 'badge-success'}`}>
                {user.isDeleted ? 'Deleted' : 'Active'}
              </span>
            ),
          },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right' as const,
            render: (user: any) => (
              <div className="flex items-center justify-end gap-1">
                <ActionButton action="view" onClick={() => handleViewUser(user._id)} title="View" />
                {canManageRoles && !user.isDeleted && (
                  <ActionButton action="edit" onClick={() => handleOpenRoleDialog(user)} title="Change Role" />
                )}
                {canDeleteUsers && !user.isDeleted && (
                  <ActionButton action="delete" onClick={() => handleOpenDeleteDialog(user)} title="Delete" />
                )}
                {canManageUsers && user.isDeleted && (
                  <ActionButton action="history" onClick={() => handleOpenRestoreDialog(user)} title="Restore" className="!text-green-500 hover:!text-green-600 hover:!bg-green-50 dark:!text-green-400 dark:hover:!bg-green-900/20" />
                )}
              </div>
            ),
          },
        ]}
        data={users}
        rowKey={(user: any) => user._id}
        loading={loading}
        loadingMessage="Loading users..."
        emptyIcon={<Person />}
        emptyTitle="No users found"
        emptyMessage="Try adjusting your filters"
        pagination={totalPages > 1 ? {
          page,
          totalPages,
          total,
          limit: 10,
          onPageChange: setPage,
          itemLabel: 'users',
        } : undefined}
      />

      {/* View User Dialog */}
      <Modal
        isOpen={viewDialogOpen}
        onClose={() => setViewDialogOpen(false)}
        title="User Details"
        footer={
          <div className="flex gap-2 w-full justify-end">
            <Button variant="ghost" onClick={() => setViewDialogOpen(false)}>Close</Button>
            {selectedUser && canManageRoles && !selectedUser.isDeleted && (
              <Button
                onClick={() => {
                  setViewDialogOpen(false);
                  handleOpenRoleDialog(selectedUser);
                }}
              >
                Change Role
              </Button>
            )}
          </div>
        }
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-text-secondary uppercase">Name</label>
                <p className="text-text-primary text-sm font-medium">{selectedUser.name}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary uppercase">Email</label>
                <p className="text-text-primary text-sm font-medium">{selectedUser.email || 'N/A'}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary uppercase">Phone</label>
                <p className="text-text-primary text-sm font-medium">{selectedUser.phone || 'N/A'}</p>
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary uppercase">Role</label>
                <div className="mt-1">
                  {selectedUser.role === 'admin' ? (
                    <span className="badge badge-primary">
                      {selectedUser.adminRoleId && availableRoles.length > 0
                        ? (availableRoles.find(r => r._id === selectedUser.adminRoleId)?.name || 'Admin')
                        : (selectedUser.adminLevel ? ADMIN_LEVEL_LABELS[selectedUser.adminLevel] : 'Admin')
                      }
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">User</span>
                  )}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary uppercase">Status</label>
                <div className="mt-1">
                  <span className={`badge ${selectedUser.isDeleted ? 'badge-error' : 'badge-success'}`}>
                    {selectedUser.isDeleted ? 'Deleted' : 'Active'}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-text-secondary uppercase">Created</label>
                <p className="text-text-primary text-sm font-medium">{new Date(selectedUser.createdAt).toLocaleString()}</p>
              </div>
              {selectedUser.isDeleted && selectedUser.deletedAt && (
                <div>
                  <label className="text-xs font-semibold text-text-secondary uppercase">Deleted At</label>
                  <p className="text-text-primary text-sm font-medium">{new Date(selectedUser.deletedAt).toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Role Dialog */}
      <Modal
        isOpen={roleDialogOpen}
        onClose={() => setRoleDialogOpen(false)}
        title="Update User Role"
        footer={
          <div className="flex gap-2 w-full justify-end">
            <Button variant="ghost" onClick={() => setRoleDialogOpen(false)} disabled={actionLoading}>Cancel</Button>
            <Button
              onClick={handleUpdateRole}
              disabled={actionLoading}
              isLoading={actionLoading}
            >
              Update Role
            </Button>
          </div>
        }
      >
        {selectedUser && (
          <div className="space-y-4">
            <p className="text-sm text-text-secondary">Update role for user: <strong className="text-text-primary">{selectedUser.name}</strong></p>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-text-primary">Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as 'user' | 'admin')}
                className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary"
              >
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            {newRole === 'admin' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-1">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-text-primary">Admin Role</label>
                  {rolesLoading ? (
                    <div className="text-sm text-text-secondary">Loading roles...</div>
                  ) : (
                    <select
                      value={newAdminRoleId}
                      onChange={(e) => setNewAdminRoleId(e.target.value)}
                      className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary"
                    >
                      <option value="">-- Select a custom Role --</option>
                      {availableRoles.map(role => (
                        <option key={role._id} value={role._id}>{role.name}</option>
                      ))}
                    </select>
                  )}
                  <p className="text-xs text-text-secondary mt-1">
                    Select a custom role to grant tailored permissions.
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-border-subtle">
                  <label className="block text-sm font-medium text-text-primary">Legacy Admin Level (Fallback)</label>
                  <select
                    value={newAdminLevel}
                    onChange={(e) => setNewAdminLevel(Number(e.target.value) as AdminLevel)}
                    className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary opacity-80"
                  >
                    <option value={1}>Moderator</option>
                    <option value={2}>Admin</option>
                    <option value={3}>Super Admin</option>
                  </select>
                  <div className="bg-blue-50 text-blue-700 p-3 rounded-lg text-xs mt-2">
                    Super Admin level bypasses specific role permissions. Use with caution.
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Delete Dialog */}
      <Modal
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title="Delete User"
        footer={
          <div className="flex gap-2 w-full justify-end">
            <Button variant="ghost" onClick={() => setDeleteDialogOpen(false)} disabled={actionLoading}>Cancel</Button>
            <Button
              variant="danger"
              onClick={handleDeleteUser}
              disabled={actionLoading}
              isLoading={actionLoading}
            >
              Delete User
            </Button>
          </div>
        }
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="bg-orange-50 text-orange-800 p-4 rounded-lg border border-orange-200">
              Are you sure you want to delete <strong className="font-semibold">{selectedUser.name}</strong>?
            </div>
            <p className="text-sm text-text-secondary">
              By default, this will perform a soft delete. The user account will be marked as deleted but can be restored later.
            </p>
            <div className="flex items-center gap-2 mt-4">
              <input
                type="checkbox"
                id="hardDelete"
                checked={hardDelete}
                onChange={(e) => setHardDelete(e.target.checked)}
                className="rounded border-gray-300 text-red-600 focus:ring-red-500"
              />
              <label htmlFor="hardDelete" className="text-sm text-text-primary">Permanently delete (cannot be restored)</label>
            </div>
            {hardDelete && (
              <div className="text-red-600 text-xs font-semibold animate-in fade-in">
                Warning: Permanent deletion cannot be undone!
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Restore Dialog */}
      <Modal
        isOpen={restoreDialogOpen}
        onClose={() => setRestoreDialogOpen(false)}
        title="Restore User"
        footer={
          <div className="flex gap-2 w-full justify-end">
            <Button variant="ghost" onClick={() => setRestoreDialogOpen(false)} disabled={actionLoading}>Cancel</Button>
            <Button
              onClick={handleRestoreUser}
              disabled={actionLoading}
              isLoading={actionLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              Restore User
            </Button>
          </div>
        }
      >
        {selectedUser && (
          <div className="space-y-4">
            <div className="bg-blue-50 text-blue-800 p-4 rounded-lg border border-blue-200">
              Are you sure you want to restore <strong className="font-semibold">{selectedUser.name}</strong>?
            </div>
            <p className="text-sm text-text-secondary">
              This will restore the user account and they will be able to login again.
            </p>
          </div>
        )}
      </Modal>

    </div>
  );
}
