export interface TaxSettings {
    rate: number;
    label: string;
}

export interface ShippingSettings {
    standardCost: number;
    freeShippingThreshold: number;
}

export interface PublicSettings {
    tax: TaxSettings;
    shipping: ShippingSettings;
}
