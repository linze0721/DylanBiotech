export interface PaymentSettingsType {
    razorpay: {
        enabled: boolean;
        keyId: string;
        keySecret: string;
    };
}

export interface TaxSettingsType {
    rate: number;
    label: string;
}

export interface ShippingSettingsType {
    standardCost: number;
    freeShippingThreshold: number;
}

export interface SettingsResponse {
    payment: PaymentSettingsType;
    tax: TaxSettingsType;
    shipping: ShippingSettingsType;
}
