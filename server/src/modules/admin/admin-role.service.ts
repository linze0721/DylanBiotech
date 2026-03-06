import AdminRole, { IAdminRole } from './models/admin-role.model';
import { Permission } from '../../types/permissions';
import { Types } from 'mongoose';

export class AdminRoleService {
    async createRole(data: { name: string; description?: string; permissions?: Permission[] }): Promise<IAdminRole> {
        const existingRole = await AdminRole.findOne({ name: data.name });
        if (existingRole) {
            throw new Error(`Role with name ${data.name} already exists`);
        }

        const role = new AdminRole({
            name: data.name,
            description: data.description,
            permissions: data.permissions || [],
        });

        return await role.save();
    }

    async getRoleById(id: string): Promise<IAdminRole | null> {
        return await AdminRole.findById(id);
    }

    async getRoles(): Promise<IAdminRole[]> {
        return await AdminRole.find().sort({ name: 1 });
    }

    async updateRole(id: string, data: { name?: string; description?: string; permissions?: Permission[] }): Promise<IAdminRole | null> {
        const role = await AdminRole.findById(id);
        if (!role) {
            throw new Error('Role not found');
        }

        if (role.isSystem) {
            throw new Error('Cannot modify system roles');
        }

        if (data.name && data.name !== role.name) {
            const existingRole = await AdminRole.findOne({ name: data.name });
            if (existingRole) {
                throw new Error(`Role with name ${data.name} already exists`);
            }
            role.name = data.name;
        }

        if (data.description !== undefined) {
            role.description = data.description;
        }

        if (data.permissions !== undefined) {
            role.permissions = data.permissions;
        }

        return await role.save();
    }

    async deleteRole(id: string): Promise<boolean> {
        const role = await AdminRole.findById(id);
        if (!role) {
            return false;
        }

        if (role.isSystem) {
            throw new Error('Cannot delete system roles');
        }

        // TODO: Verify if role is assigned to any users before deleting
        // We'll perform this check in the controller or user service

        await AdminRole.findByIdAndDelete(id);
        return true;
    }
}
