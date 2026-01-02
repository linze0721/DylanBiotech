import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2 as Edit, FiTrash2 as Delete, FiShield as AdminPanelSettings } from 'react-icons/fi';
import {
  listAdmins,
  promoteUserToAdmin,
  updateAdminPermissions,
  type Admin as IAdmin,
  type AdminLevel,
  type Permission
} from '../../services/adminApi';
import { listUsers, updateUserRole } from '../../services/userApi';
import { useAuth } from '../../context/AuthContext';
import AdminPageHeader from '../../components/common/AdminPageHeader';
import AdminSearchInput from '../../components/common/AdminSearchInput';
import AdminFilterSelect from '../../components/common/AdminFilterSelect';


const ADMIN_LEVEL_LABELS: Record<AdminLevel, string> = {
  1: 'Moderator',
  2: 'Admin',
  3: 'Super Admin',
};

const PERMISSION_GROUPS: Record<string, Permission[]> = {
  users: ['view_users', 'manage_users', 'delete_users', 'manage_user_roles'],
  products: ['view_products', 'create_products', 'update_products', 'delete_products'],
  categories: ['view_categories', 'manage_categories'],
  tags: ['view_tag_categories', 'manage_tag_categories'],
  admins: ['view_admins', 'manage_admins', 'manage_admin_permissions'],
  analytics: ['view_analytics', 'view_dashboard'],
  settings: ['manage_settings'],
};

// Simple Modal Component
function Modal({ isOpen, onClose, title, children, footer }: any) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-xl border border-border-subtle shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
          <h3 className="text-lg font-bold text-text-primary">{title}</h3>
          <button onClick={onClose} className="text-text-secondary hover:text-text-primary">
            <span className="text-2xl">×</span>
          </button>
        </div>
        <div className="p-6 max-h-[70vh] overflow-y-auto">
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

export default function AdminManagement() {
  const { user: currentUser } = useAuth();
  const [admins, setAdmins] = useState<IAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('');

  // Dialogs
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<IAdmin | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    userId: '',
    email: '', // Used for search/creation
    adminLevel: 2 as AdminLevel,
    permissions: [] as Permission[],
  });

  const canManageAdmins = currentUser?.permissions?.includes('manage_admins') || currentUser?.adminLevel === 3;

  useEffect(() => {
    if (canManageAdmins) {
      loadAdmins();
    } else {
      setError('Access denied. You do not have permission to manage admins.');
      setLoading(false);
    }
  }, [canManageAdmins]);

  const loadAdmins = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await listAdmins({ limit: 100 }); // Fetch all admins for now
      setAdmins(response.admins);
    } catch (err: any) {
      setError(err.message || 'Failed to load admins');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdmin = async () => {
    try {
      setActionLoading(true);
      setError(null);

      // 1. Find user by email
      const userResponse = await listUsers({ search: formData.email, limit: 1 });
      const user = userResponse.users.find(u => u.email?.toLowerCase() === formData.email.toLowerCase());

      if (!user) {
        throw new Error('User not found with this email');
      }

      // 2. Promote to admin
      await promoteUserToAdmin(user._id, formData.adminLevel);

      // 3. Set permissions if any are selected (Wait, permissions might be set via updateAdminPermissions?)
      if (formData.permissions.length > 0) {
        await updateAdminPermissions(user._id, {
          permissions: formData.permissions
        });
      }

      setSuccess('Admin created successfully');
      setCreateDialogOpen(false);
      resetForm();
      await loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to create admin');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateAdmin = async () => {
    if (!selectedAdmin) return;
    try {
      setActionLoading(true);
      setError(null);
      await updateAdminPermissions(selectedAdmin._id, {
        adminLevel: formData.adminLevel,
        permissions: formData.permissions,
      });
      setSuccess('Admin updated successfully');
      setEditDialogOpen(false);
      await loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to update admin');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteAdmin = async () => {
    if (!selectedAdmin) return;
    try {
      setActionLoading(true);
      setError(null);
      // Demote to regular user
      await updateUserRole(selectedAdmin._id, { role: 'user' });

      setSuccess('Admin removed successfully');
      setDeleteDialogOpen(false);
      await loadAdmins();
    } catch (err: any) {
      setError(err.message || 'Failed to remove admin');
    } finally {
      setActionLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      userId: '',
      email: '',
      adminLevel: 2,
      permissions: [],
    });
  };

  const togglePermission = (permission: Permission) => {
    setFormData(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = admin.name?.toLowerCase().includes(search.toLowerCase()) ||
      admin.email?.toLowerCase().includes(search.toLowerCase());
    const matchesLevel = levelFilter ? admin.adminLevel?.toString() === levelFilter : true;
    return matchesSearch && matchesLevel;
  });

  if (!canManageAdmins) {
    return (
      <div className="p-4 text-center">
        <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
          Access denied. You do not have permission to manage admins.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Admin Management"
        description="Manage administrator access levels and permissions"
        action={
          <button
            onClick={() => {
              resetForm();
              setCreateDialogOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors font-medium"
          >
            <FiPlus className="text-lg" />
            Add New Admin
          </button>
        }
      />

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4 flex items-center justify-between">
          <span className="text-red-700">{error}</span>
          <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900">×</button>
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4 flex items-center justify-between">
          <span className="text-green-700">{success}</span>
          <button onClick={() => setSuccess(null)} className="text-green-700 hover:text-green-900">×</button>
        </div>
      )}

      <div className="bg-surface rounded-xl border border-border-subtle shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-4 mb-4">
          <div className="flex-1">
            <AdminSearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search admins by name or email..."
              sx={{ width: '100%' }}
            />
          </div>
          <div className="w-full md:w-64">
            <AdminFilterSelect
              value={levelFilter}
              label="Admin Level"
              onChange={setLevelFilter}
              options={[
                { value: '', label: 'All Levels' },
                { value: '1', label: 'Moderator' },
                { value: '2', label: 'Admin' },
                { value: '3', label: 'Super Admin' },
              ]}
              fullWidth
            />
          </div>
        </div>

        {/* Stats */}
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border-subtle">
          <span className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 text-primary rounded-lg border border-primary/20 text-sm font-medium">
            Total Admins: {admins.length}
          </span>
        </div>
      </div>

      <div className="card-base overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-surface-highlight border-b border-border-subtle">
                <tr>
                  <th className="table-header">User</th>
                  <th className="table-header">Level</th>
                  <th className="table-header">Permissions</th>
                  <th className="table-header">Last Updated</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-surface divide-y divide-border-subtle">
                {filteredAdmins.map((admin) => (
                  <tr key={admin._id} className="hover:bg-surface-highlight transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <AdminPanelSettings className="text-primary" />
                        <div>
                          <div className="font-medium text-text-primary">{admin.name}</div>
                          <div className="text-xs text-text-secondary">{admin.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className="badge badge-primary">
                        {ADMIN_LEVEL_LABELS[admin.adminLevel || 2]}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className="bg-surface-highlight text-text-secondary text-xs px-2 py-1 rounded border border-border-subtle">
                        {admin.permissions?.length || 0} permissions
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="text-text-secondary text-sm">
                        {new Date(admin.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="table-cell text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setSelectedAdmin(admin);
                            setFormData({
                              userId: admin._id,
                              email: admin.email || '',
                              adminLevel: admin.adminLevel || 2,
                              permissions: admin.permissions || []
                            });
                            setEditDialogOpen(true);
                          }}
                          className="btn-icon-ghost"
                          title="Edit Permissions"
                        >
                          <Edit className="text-lg" />
                        </button>
                        <button
                          onClick={() => {
                            setSelectedAdmin(admin);
                            setDeleteDialogOpen(true);
                          }}
                          className="p-2 text-red-500 hover:text-red-400 hover:bg-red-50/10 rounded-lg transition-colors"
                          title="Remove Admin"
                        >
                          <Delete className="text-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Admin Dialog */}
      <Modal
        isOpen={createDialogOpen}
        onClose={() => setCreateDialogOpen(false)}
        title="Add New Admin"
        footer={
          <div className="flex gap-2 w-full justify-end">
            <button onClick={() => setCreateDialogOpen(false)} disabled={actionLoading} className="px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-highlight rounded-lg transition-colors">Cancel</button>
            <button
              onClick={handleCreateAdmin}
              disabled={actionLoading}
              className="px-4 py-2 text-sm font-medium bg-primary text-white hover:bg-accent rounded-lg transition-colors flex items-center gap-2"
            >
              {actionLoading && <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>}
              Add Admin
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">User Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter user email to promote"
              className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary"
            />
            <p className="text-xs text-text-secondary mt-1">User must already verify their email.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Admin Level</label>
            <select
              value={formData.adminLevel}
              onChange={(e) => setFormData({ ...formData, adminLevel: Number(e.target.value) as AdminLevel })}
              className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary"
            >
              <option value={1}>Moderator</option>
              <option value={2}>Admin</option>
              <option value={3}>Super Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Permissions</label>
            <div className="space-y-3">
              {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
                <div key={group} className="border border-border-subtle rounded-lg p-3">
                  <h4 className="text-xs font-bold text-text-secondary uppercase mb-2">{group}</h4>
                  <div className="flex flex-wrap gap-2">
                    {permissions.map(perm => (
                      <label key={perm} className="flex items-center gap-2 cursor-pointer bg-surface-highlight px-2 py-1 rounded border border-border-subtle hover:border-primary transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.permissions.includes(perm)}
                          onChange={() => togglePermission(perm)}
                          className="rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span className="text-xs font-medium text-text-primary">{perm.replace(/_/g, ' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Edit Admin Dialog */}
      <Modal
        isOpen={editDialogOpen}
        onClose={() => setEditDialogOpen(false)}
        title="Edit Admin Permissions"
        footer={
          <div className="flex gap-2 w-full justify-end">
            <button onClick={() => setEditDialogOpen(false)} disabled={actionLoading} className="px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-highlight rounded-lg transition-colors">Cancel</button>
            <button
              onClick={handleUpdateAdmin}
              disabled={actionLoading}
              className="px-4 py-2 text-sm font-medium bg-primary text-white hover:bg-accent rounded-lg transition-colors flex items-center gap-2"
            >
              {actionLoading && <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>}
              Update Admin
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          {selectedAdmin && (
            <p className="text-sm text-text-secondary mb-4">Editing permissions for: <strong className="text-text-primary">{selectedAdmin.name}</strong></p>
          )}

          <div>
            <label className="block text-sm font-medium text-text-primary mb-1">Admin Level</label>
            <select
              value={formData.adminLevel}
              onChange={(e) => setFormData({ ...formData, adminLevel: Number(e.target.value) as AdminLevel })}
              className="w-full bg-surface border border-border-subtle rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-primary"
            >
              <option value={1}>Moderator</option>
              <option value={2}>Admin</option>
              <option value={3}>Super Admin</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">Permissions</label>
            <div className="space-y-3">
              {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
                <div key={group} className="border border-border-subtle rounded-lg p-3">
                  <h4 className="text-xs font-bold text-text-secondary uppercase mb-2">{group}</h4>
                  <div className="flex flex-wrap gap-2">
                    {permissions.map(perm => (
                      <label key={perm} className="flex items-center gap-2 cursor-pointer bg-surface-highlight px-2 py-1 rounded border border-border-subtle hover:border-primary transition-colors">
                        <input
                          type="checkbox"
                          checked={formData.permissions.includes(perm)}
                          onChange={() => togglePermission(perm)}
                          className="rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <span className="text-xs font-medium text-text-primary">{perm.replace(/_/g, ' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Delete Dialog */}
      <Modal
        isOpen={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title="Remove Admin Access"
        footer={
          <div className="flex gap-2 w-full justify-end">
            <button onClick={() => setDeleteDialogOpen(false)} disabled={actionLoading} className="px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-highlight rounded-lg transition-colors">Cancel</button>
            <button
              onClick={handleDeleteAdmin}
              disabled={actionLoading}
              className="px-4 py-2 text-sm font-medium bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors flex items-center gap-2"
            >
              {actionLoading && <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>}
              Remove Admin
            </button>
          </div>
        }
      >
        {selectedAdmin && (
          <div className="space-y-4">
            <div className="bg-orange-50 text-orange-800 p-4 rounded-lg border border-orange-200">
              Are you sure you want to remove admin access for <strong className="font-semibold">{selectedAdmin.name}</strong>?
            </div>
            <p className="text-sm text-text-secondary">
              This user will be demoted to a regular user. They will lose all admin privileges immediately.
            </p>
          </div>
        )}
      </Modal>

    </div>
  );
}
