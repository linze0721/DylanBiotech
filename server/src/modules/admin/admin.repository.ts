import { BaseRepository } from '../core/repository/base.repository';
import User, { IUser, UserRole } from '../users/models/user.model';
import { AdminLevel } from '../../types/permissions';

export class AdminRepository extends BaseRepository<IUser> {
    constructor() {
        super(User);
    }

    async findAdmins(
        query: any = {},
        projection: any = '-password',
        options: any = { sort: { createdAt: -1 }, lean: true }
    ): Promise<Array<Omit<IUser, 'password'>>> {
        // Ensure we only look for admins
        const adminQuery = { ...query, role: 'admin' };
        return await this.model.find(adminQuery, projection, options) as any;
    }

    async countAdmins(query: any = {}): Promise<number> {
        const adminQuery = { ...query, role: 'admin' };
        return await this.model.countDocuments(adminQuery);
    }

    async findAdminById(id: string): Promise<IUser | null> {
        return await this.model.findOne({ _id: id, role: 'admin' });
    }

    async countSuperAdmins(): Promise<number> {
        return await this.model.countDocuments({
            role: 'admin',
            adminLevel: AdminLevel.SUPER_ADMIN,
            isDeleted: { $ne: true }
        });
    }
}
