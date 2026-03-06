import { BaseRepository } from "../core/repository/base.repository";
import AddressModel from "./models/address.model";

export class AddressRepository extends BaseRepository<any> {
    constructor() {
        super(AddressModel);
    }
    async findByUserId(userId: string) {
        return await this.model.find({ userId }).sort({ createdAt: -1 });
    }
    async findByUserIdAndId(userId: string, addressId: string) {
        return await this.model.findOne({ _id: addressId, userId });
    }
    async countByUserId(userId: string) {
        return await this.model.countDocuments({ userId });
    }
    async unsetDefaults(userId: string, excludeId?: string) {
        const query: any = { userId };
        if (excludeId) {
            query._id = { $ne: excludeId };
        }
        await this.model.updateMany(query, { isDefault: false });
    }
    async findOtherDefault(userId: string, excludeId: string) {
        return await this.model.findOne({ userId, _id: { $ne: excludeId } });
    }
}
