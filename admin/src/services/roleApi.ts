import { apiFetch } from '../utils/apiFetch';
import type { Permission } from './adminApi';

export interface AdminRole {
    _id: string;
    name: string;
    description?: string;
    permissions: Permission[];
    isSystem: boolean;
    createdAt: string;
}

export interface ListRolesResponse {
    success: boolean;
    roles: AdminRole[];
}

export async function listRoles(): Promise<ListRolesResponse> {
    const response = await apiFetch<any>('/admin/roles');
    return response.data;
}

export async function createRole(data: Partial<AdminRole>): Promise<AdminRole> {
    const response = await apiFetch<any>('/admin/roles', {
        method: 'POST',
        body: JSON.stringify(data),
    });
    return response.data.role;
}

export async function updateRole(id: string, data: Partial<AdminRole>): Promise<AdminRole> {
    const response = await apiFetch<any>(`/admin/roles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    return response.data.role;
}

export async function deleteRole(id: string): Promise<void> {
    await apiFetch<any>(`/admin/roles/${id}`, {
        method: 'DELETE',
    });
}
