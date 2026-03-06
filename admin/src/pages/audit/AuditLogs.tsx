import { useState, useEffect } from 'react';
import { FiFilter, FiActivity } from 'react-icons/fi';
import { DataTable, type DataTableColumn } from '@dylan/ui';

interface AuditLog {
    _id: string;
    adminId: { name: string; email: string };
    action: string;
    entity: string;
    createdAt: string;
    ipAddress?: string;
}

export default function AuditLogs() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setTimeout(() => {
            setLogs([
                {
                    _id: '1',
                    adminId: { name: 'Admin User', email: 'admin@example.com' },
                    action: 'UPDATE',
                    entity: 'Product',
                    createdAt: new Date().toISOString(),
                    ipAddress: '192.168.1.1'
                }
            ]);
            setLoading(false);
        }, 500);
    }, []);

    const columns: DataTableColumn<AuditLog>[] = [
        {
            key: 'createdAt',
            label: 'Given Time (UTC)',
            render: (log) => (
                <span className="text-text-secondary whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                </span>
            ),
        },
        {
            key: 'adminId',
            label: 'Admin User',
            render: (log) => (
                <div>
                    <div className="font-medium">{log.adminId.name}</div>
                    <div className="text-xs text-text-secondary">{log.adminId.email}</div>
                </div>
            ),
        },
        {
            key: 'action',
            label: 'Action',
            render: (log) => (
                <span className={`px-2 py-1 rounded text-xs font-medium ${log.action === 'CREATE' ? 'bg-success/10 text-success' :
                        log.action === 'UPDATE' ? 'bg-warning/10 text-warning-dark' :
                            log.action === 'DELETE' ? 'bg-error/10 text-error' :
                                'bg-primary/10 text-primary'
                    }`}>
                    {log.action}
                </span>
            ),
        },
        {
            key: 'entity',
            label: 'Entity',
            render: (log) => <span className="font-medium">{log.entity}</span>,
        },
        {
            key: 'ipAddress',
            label: 'IP Address',
            render: (log) => (
                <span className="text-text-secondary">{log.ipAddress || 'Unknown'}</span>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold">System Audit Logs</h1>
                    <p className="text-text-secondary">Track administrative actions and system changes</p>
                </div>
            </div>

            {/* Filter bar */}
            <div className="bg-surface rounded-xl border border-border p-4">
                <div className="text-sm text-text-secondary flex items-center gap-2">
                    <FiFilter /> Filters coming soon...
                </div>
            </div>

            <DataTable<AuditLog>
                columns={columns}
                data={logs}
                rowKey={(log) => log._id}
                loading={loading}
                loadingMessage="Loading audit logs..."
                emptyIcon={<FiActivity />}
                emptyTitle="No audit logs found"
                emptyMessage="No audit logs matching criteria."
            />
        </div>
    );
}
