
import { SettingsRepository } from "./settings.repository";
import { ISettings } from "./models/settings.model";

export class SettingsService {
    private settingsRepository: SettingsRepository;

    constructor() {
        this.settingsRepository = new SettingsRepository();
    }

    async getSettings(): Promise<ISettings> {
        return await this.settingsRepository.getSettings();
    }

    async updateSettings(data: Partial<ISettings>): Promise<ISettings> {
        return await this.settingsRepository.updateSettings(data);
    }

    async getPublicSettings() {
        const settings = await this.getSettings();

        return {
            payment: {
                razorpay: {
                    enabled: settings?.payment?.razorpay?.enabled || false,
                    keyId: settings?.payment?.razorpay?.keyId || ''
                }
            },
            tax: {
                rate: settings?.tax?.rate ?? 18,
                label: settings?.tax?.label || 'GST'
            },
            shipping: {
                standardCost: settings?.shipping?.standardCost ?? 50,
                freeShippingThreshold: settings?.shipping?.freeShippingThreshold ?? 500
            }
        };
    }
}
