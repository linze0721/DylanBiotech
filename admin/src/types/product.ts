export interface CategoryRef {
    _id: string;
    name: string;
    slug?: string;
}

export interface Product {
    _id: string;
    name: string;
    brand: string;
    description: string;
    price: number;
    originalPrice?: number;
    discountPercentage?: number;
    mainCategory: string | CategoryRef;
    subCategory?: string | CategoryRef;
    childCategory?: string | CategoryRef;
    tagCategories: string[] | Array<{ _id: string; name: string; color?: string; icon?: string }>;
    stock: number;
    image: string;
    images?: string[];
    isActive: boolean;
    featured: boolean;
    rating?: number;
    reviews?: number;
    createdAt: string;
    updatedAt: string;
}

export interface CreateProductData {
    name: string;
    brand: string;
    description: string;
    price: number;
    mainCategory: string;
    subCategory?: string;
    childCategory?: string;
    tagCategories?: string[];
    stock?: number;
    image: string;
    images?: string[];
    isActive?: boolean;
    featured?: boolean;
    rating?: number;
    reviews?: number;
    originalPrice?: number;
    discountPercentage?: number;
}

export interface ProductVariant {
    _id?: string;
    product?: string;
    name: string;
    sku: string;
    price: number;
    originalPrice?: number;
    discountPercentage?: number;
    stock: number;
    attributes: Record<string, string>;
    image?: string;
    isActive: boolean;
    createdAt?: string;
    updatedAt?: string;
    errors?: Record<string, string>;
}

export interface CreateVariantData {
    product: string;
    name: string;
    sku: string;
    price: number;
    stock: number;
    attributes?: Record<string, string>;
    image?: string;
    isActive?: boolean;
    originalPrice?: number;
    discountPercentage?: number;
}
