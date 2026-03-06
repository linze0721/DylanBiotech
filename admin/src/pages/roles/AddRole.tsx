import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { Button } from '@dylan/ui';
import { createRole, updateRole, type AdminRole } from '../../services/roleApi';
import { apiFetch } from '../../utils/apiFetch';
import type { Permission } from '../../services/adminApi';

const AVAILABLE_PERMISSIONS: { value: Permission; label: string; group: string }[] = [
    { value: 'view_users', label: 'View Users', group: 'Users' },
    { value: 'manage_users', label: 'Manage Users', group: 'Users' },
    { value: 'delete_users', label: 'Delete Users', group: 'Users' },
    { value: 'manage_user_roles', label: 'Manage User Roles', group: 'Users' },
    { value: 'view_products', label: 'View Products', group: 'Catalog' },
    { value: 'create_products', label: 'Create Products', group: 'Catalog' },
    { value: 'update_products', label: 'Update Products', group: 'Catalog' },
    { value: 'delete_products', label: 'Delete Products', group: 'Catalog' },
    { value: 'view_categories', label: 'View Categories', group: 'Catalog' },
    { value: 'manage_categories', label: 'Manage Categories', group: 'Catalog' },
    { value: 'view_tag_categories', label: 'View Tag Categories', group: 'Catalog' },
    { value: 'manage_tag_categories', label: 'Manage Tag Categories', group: 'Catalog' },
    { value: 'view_admins', label: 'View Admins', group: 'System' },
    { value: 'manage_admins', label: 'Manage Admins', group: 'System' },
    { value: 'manage_admin_permissions', label: 'Manage Admin Permissions', group: 'System' },
    { value: 'view_analytics', label: 'View Analytics', group: 'System' },
    { value: 'view_dashboard', label: 'View Dashboard', group: 'System' },
    { value: 'manage_settings', label: 'Manage Settings', group: 'System' },
];

export default function AddRole() {
    const { id } = useParams<{ id: string }>();
    const isEdit = Boolean(id);
    const navigate = useNavigate();

    const [loading, setLoading] = useState(isEdit);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState<Partial<AdminRole>>({
        name: '',
        description: '',
        permissions: [] as Permission[],
    });

    useEffect(() => {
        if (isEdit && id) {
            const fetchRole = async () => {
                try {
                    setLoading(true);
                    // roleApi doesn't have getRoleById currently, we can use apiFetch directly
                    const res = await apiFetch<any>(`/admin/roles/${id}`);
                    const roleData = res.data?.role || res.data; // Handle nested or direct response

                    setFormData({
                        name: roleData.name || '',
                        description: roleData.description || '',
                        permissions: roleData.permissions || [],
                    });
                } catch (err: any) {
                    setError(err.message || 'Failed to fetch role details');
                } finally {
                    setLoading(false);
                }
            };
            fetchRole();
        }
    }, [isEdit, id]);

    const handlePermissionToggle = (permission: Permission) => {
        const currentPermissions = formData.permissions || [];
        const newPermissions = currentPermissions.includes(permission)
            ? currentPermissions.filter((p) => p !== permission)
            : [...currentPermissions, permission];

        setFormData({ ...formData, permissions: newPermissions });
    };

    const handleSelectAll = () => {
        const allPerms = AVAILABLE_PERMISSIONS.map(p => p.value);
        setFormData({ ...formData, permissions: allPerms });
    };

    const handleDeselectAll = () => {
        setFormData({ ...formData, permissions: [] });
    };

    const handleToggleGroup = (groupName: string) => {
        const groupPerms = AVAILABLE_PERMISSIONS.filter(p => p.group === groupName).map(p => p.value);
        const currentPermissions = formData.permissions || [];

        // Check if all perms in this group are already selected
        const allSelected = groupPerms.every(p => currentPermissions.includes(p));

        let newPermissions: Permission[];
        if (allSelected) {
            // Remove all perms in this group
            newPermissions = currentPermissions.filter(p => !groupPerms.includes(p));
        } else {
            // Add all missing perms in this group
            const missingPerms = groupPerms.filter(p => !currentPermissions.includes(p));
            newPermissions = [...currentPermissions, ...missingPerms];
        }

        setFormData({ ...formData, permissions: newPermissions });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            setError(null);

            if (isEdit && id) {
                await updateRole(id, formData);
            } else {
                await createRole(formData);
            }

            navigate('/admin/roles');
        } catch (err: any) {
            setError(err.message || 'Failed to save role');
        } finally {
            setSubmitting(false);
        }
    };

    // Group permissions for rendering
    const permissionsByGroup = AVAILABLE_PERMISSIONS.reduce((acc, curr) => {
        if (!acc[curr.group]) acc[curr.group] = [];
        acc[curr.group].push(curr);
        return acc;
    }, {} as Record<string, typeof AVAILABLE_PERMISSIONS>);

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-4">
                <Button
                    variant="ghost"
                    onClick={() => navigate('/admin/roles')}
                    className="p-2"
                >
                    <FiArrowLeft className="text-xl" />
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">{isEdit ? 'Edit Role' : 'Create New Role'}</h1>
                    <p className="text-text-secondary">Configure permissions for this administrative role</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="bg-surface rounded-xl border border-border p-6 shadow-sm space-y-6">
                {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-lg border border-red-200">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="p-8 text-center text-text-secondary">Loading role data...</div>
                ) : (
                    <>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Role Name *</label>
                                <input
                                    type="text"
                                    required
                                    className="input w-full"
                                    value={formData.name || ''}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. Warehouse Manager"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Description</label>
                                <input
                                    type="text"
                                    className="input w-full"
                                    value={formData.description || ''}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    placeholder="Short description of what this role does"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-medium">Permissions</h3>
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={handleSelectAll}
                                        className="text-sm py-1 bg-primary/10 text-primary hover:bg-primary/20"
                                    >
                                        Select All
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={handleDeselectAll}
                                        className="text-sm py-1 bg-gray-100 text-gray-700 hover:bg-gray-200"
                                    >
                                        Deselect All
                                    </Button>
                                </div>
                            </div>
                            <div className="space-y-6">
                                {Object.entries(permissionsByGroup).map(([group, perms]) => {
                                    const isAllGroupSelected = perms.every(p => formData.permissions?.includes(p.value));
                                    const isSomeGroupSelected = perms.some(p => formData.permissions?.includes(p.value));

                                    return (
                                        <div key={group} className="bg-background/50 rounded-lg p-4 border border-border">
                                            <div className="flex justify-between items-center border-b border-border pb-2 mb-3">
                                                <h4 className="font-medium text-text-primary">{group}</h4>
                                                <label className="flex items-center gap-2 cursor-pointer group-checkbox text-sm">
                                                    <input
                                                        type="checkbox"
                                                        className="rounded border-gray-300 text-primary focus:ring-primary w-4 h-4"
                                                        checked={formData.permissions ? isAllGroupSelected : false}
                                                        ref={(input) => {
                                                            if (input) {
                                                                input.indeterminate = !isAllGroupSelected && isSomeGroupSelected;
                                                            }
                                                        }}
                                                        onChange={() => handleToggleGroup(group)}
                                                    />
                                                    <span className="text-text-secondary select-none">Select {group}</span>
                                                </label>
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                                                {perms.map((perm) => (
                                                    <label key={perm.value} className="flex items-start gap-2 cursor-pointer group">
                                                        <div className="pt-0.5">
                                                            <input
                                                                type="checkbox"
                                                                className="rounded border-gray-300 text-primary focus:ring-primary w-4 h-4"
                                                                checked={formData.permissions?.includes(perm.value) || false}
                                                                onChange={() => handlePermissionToggle(perm.value)}
                                                            />
                                                        </div>
                                                        <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                                                            {perm.label}
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-border">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => navigate('/admin/roles')}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={submitting || loading}
                        isLoading={submitting}
                        leftIcon={!submitting ? <FiSave /> : undefined}
                    >
                        {isEdit ? 'Save Changes' : 'Create Role'}
                    </Button>
                </div>
            </form>
        </div>
    );
}
