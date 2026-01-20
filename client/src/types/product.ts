export interface CategoryRef {
    _id: string;
    name: string;
    slug?: string;
}

export interface ProductSpecifications {
    additionalInfo?: {
        manufacturer?: string;
        packer?: string;
        importer?: string;
        itemWeight?: string;
        dimensions?: string;
        netQuantity?: string;
        genericName?: string;
        countryOfOrigin?: string;
    };
    keyFeatures?: string[];
}

export interface VariantSpecifications {
    // Dynamic key-value pairs
    [key: string]: string | undefined;
}

export interface Product {
    _id: string;
    name: string;
    brand: string;
    description: string;
    price: number;
    mainCategory: string | CategoryRef;
    subCategory?: string | CategoryRef;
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
    originalPrice?: number;
    discountPercentage?: number;
    productType?: 'physical' | 'digital' | 'service';
    digitalFile?: string;
    sizeChart?: string;
    specifications?: ProductSpecifications;
}

export interface ProductVariant {
    _id: string;
    product: string;
    name: string;
    sku: string;
    price: number;
    stock: number;
    specifications: Record<string, string>;
    image?: string;
    images?: string[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    originalPrice?: number;
    discountPercentage?: number;
}
