import { useState, useEffect } from 'react';
import { FiPlus, FiShield } from 'react-icons/fi';
import { DataTable, Button, ActionButton, type DataTableColumn } from '@dylan/ui';

import { listRoles, type AdminRole } from '../../services/roleApi';

export default function RolesList() {
    const [roles, setRoles] = useState<AdminRole[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchRoles = async () => {
            try {
                setLoading(true);
                const data = await listRoles();
                setRoles(data.roles || []);
            } catch (err: any) {
                setError(err.message || 'Failed to fetch roles');
            } finally {
                setLoading(false);
            }
        };
        fetchRoles();
    }, []);

    const columns: DataTableColumn<AdminRole>[] = [
        {
            key: 'name',
            label: 'Role Name',
            render: (role) => (
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-primary/10 text-primary rounded-lg">
                        <FiShield />
                    </div>
                    <span className="font-medium">{role.name}</span>
                    {role.isSystem && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full ml-2">System</span>
                    )}
                </div>
            ),
        },
        {
            key: 'description',
            label: 'Description',
            render: (role) => (
                <span className="text-text-secondary">{role.description || '-'}</span>
            ),
        },
        {
            key: 'permissions',
            label: 'Permissions',
            render: (role) => (
                <div className="flex flex-wrap gap-1">
                    {role.permissions.slice(0, 3).map((p, i) => (
                        <span key={i} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {p}
                        </span>
                    ))}
                    {role.permissions.length > 3 && (
                        <span className="text-xs bg-background text-text-secondary px-2 py-1 rounded">
                            +{role.permissions.length - 3} more
                        </span>
                    )}
                </div>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (role) => (
                <div className="flex items-center justify-end gap-2">
                    <ActionButton
                        action="edit"
                        href={`/admin/roles/${role._id}`}
                        title="Edit Role"
                    />
                    {!role.isSystem && (
                        <ActionButton
                            action="delete"
                            title="Delete Role"
                        />
                    )}
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Roles & Permissions</h1>
                    <p className="text-text-secondary">Manage administrative access levels</p>
                </div>
                <Button
                    href="/admin/roles/new"
                    leftIcon={<FiPlus />}
                >
                    Add Role
                </Button>
            </div>

            {error ? (
                <div className="p-8 text-center text-error">{error}</div>
            ) : (
                <DataTable<AdminRole>
                    columns={columns}
                    data={roles}
                    rowKey={(role) => role._id}
                    loading={loading}
                    loadingMessage="Loading roles..."
                    emptyIcon={<FiShield />}
                    emptyTitle="No roles found"
                    emptyMessage="Create your first administrative role to get started."
                />
            )}
        </div>
    );
}
