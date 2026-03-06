import { AddressRepository } from "./address.repository";
import { AppError } from "../core/errors/AppError";

export class AddressService {
    private addressRepository: AddressRepository;

    constructor() {
        this.addressRepository = new AddressRepository();
    }

    async getUserAddresses(userId: string) {
        return await this.addressRepository.findByUserId(userId);
    }

    async addAddress(userId: string, data: any) {
        // If setting as default or it's the first address, unset other defaults
        if (data.isDefault) {
            await this.addressRepository.unsetDefaults(userId);
        } else {
            // Check if this is the first address
            const count = await this.addressRepository.countByUserId(userId);
            if (count === 0) {
                data.isDefault = true;
            }
        }
        await this.addressRepository.create({ ...data, userId });
        return await this.addressRepository.findByUserId(userId);
    }

    async updateAddress(userId: string, addressId: string, data: any) {
        const address = await this.addressRepository.findByUserIdAndId(userId, addressId);
        if (!address) {
            throw new AppError("Address not found", 404);
        }
        if (data.isDefault && !address.isDefault) {
            await this.addressRepository.unsetDefaults(userId, addressId);
            data.isDefault = true;
        }
        await this.addressRepository.update(addressId, data);
        return await this.addressRepository.findByUserId(userId);
    }

    async deleteAddress(userId: string, addressId: string) {
        const address = await this.addressRepository.findByUserIdAndId(userId, addressId);
        if (!address) {
            throw new AppError("Address not found", 404);
        }
        if (address.isDefault) {
            const otherAddress = await this.addressRepository.findOtherDefault(userId, addressId);
            if (otherAddress) {
                otherAddress.isDefault = true;
                await otherAddress.save();
            }
        }
        await this.addressRepository.delete(addressId);
        return await this.addressRepository.findByUserId(userId);
    }

    async setDefaultAddress(userId: string, addressId: string) {
        const address = await this.addressRepository.findByUserIdAndId(userId, addressId);
        if (!address) {
            throw new AppError("Address not found", 404);
        }
        await this.addressRepository.unsetDefaults(userId);
        address.isDefault = true;
        await address.save();
        return await this.addressRepository.findByUserId(userId);
    }
}
