
import { BaseRepository } from "../core/repository/base.repository";
import Settings, { ISettings } from "./models/settings.model";

export class SettingsRepository extends BaseRepository<ISettings> {
    constructor() {
        super(Settings);
    }

    async getSettings(): Promise<ISettings> {
        let settings = await this.model.findOne();
        if (!settings) {
            settings = await this.model.create({});
        }
        return settings;
    }

    async updateSettings(data: Partial<ISettings>): Promise<ISettings> {
        let settings = await this.model.findOne();
        if (!settings) {
            settings = await this.model.create({});
        }

        // Deep merge or specific field update?
        // BaseRepository update uses findByIdAndUpdate which replaces top level fields if not careful with $set?
        // Actually findByIdAndUpdate with { new: true } and passed object usually does $set for top level keys.
        // For nested keys like payment.razorpay, we need to be careful.
        // The controller implements specific checks.
        // Let's rely on the service to prepare the update object or handle it here.
        // For simplicity, let's just use the model's update or save method.

        // However, standard Mongoose update of nested fields via `payment` key REPLACES the whole `payment` object if not using dot notation.
        // The controller logic was:
        // if (payment) settings.payment = payment;
        // This replaces the whole payment object.

        // Let's implement a method that takes the partial settings and updates the doc.
        // We can reuse the logic from controller: find, modify, save.

        Object.assign(settings, data);
        return await settings.save();
    }
}
