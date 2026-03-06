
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
}
