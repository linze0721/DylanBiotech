export interface Address {
    _id: string;
    name: string;
    phone: string;
    street: string;
    landmark?: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    isDefault: boolean;
    type: 'Home' | 'Work' | 'Other';
}

export interface User {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    role: 'user' | 'admin';
    addresses: Address[];
    avatar?: string;
    hasPassword?: boolean;
}
