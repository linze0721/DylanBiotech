
import { BaseRepository } from "../core/repository/base.repository";
import User, { IUser } from "./models/user.model";

export class UserRepository extends BaseRepository<IUser> {
    constructor() {
        super(User);
    }

    async findByEmail(email: string): Promise<IUser | null> {
        return await this.model.findOne({ email: email.toLowerCase().trim() });
    }

    async findByPhone(phone: string): Promise<IUser | null> {
        return await this.model.findOne({ phone });
    }

    async findAdmins(): Promise<number> {
        return await this.model.countDocuments({ role: 'admin', isDeleted: { $ne: true } });
    }

    async getUserAnalytics() {
        const totalUsers = await this.model.countDocuments({ isDeleted: { $ne: true } });
        
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        
        const newUsersLast30Days = await this.model.countDocuments({
            createdAt: { $gte: thirtyDaysAgo },
            isDeleted: { $ne: true }
        });

        const totalAdmins = await this.findAdmins();

        return {
            totalUsers,
            newUsersLast30Days,
            totalAdmins,
            totalCustomers: totalUsers - totalAdmins
        };
    }
}
