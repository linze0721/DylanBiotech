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
    costPrice?: number;
    discountPercentage?: number;
    mainCategory: string | CategoryRef;
    subCategory?: string | CategoryRef;
    childCategory?: string | CategoryRef;
    tagCategories: string[] | Array<{ _id: string; name: string; color?: string; icon?: string }>;
    stock: number;
    lowStockThreshold?: number;
    image: string;
    images?: string[];
    isActive: boolean;
    featured: boolean;
    rating?: number;
    reviews?: number;
    seo?: SeoMetadata;
    specifications?: ProductSpecifications;
    createdAt: string;
    updatedAt: string;
}

export interface SeoMetadata {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string[];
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
        [key: string]: string | undefined;
    };
    keyFeatures?: string[];
}

export interface VariantSpecifications {
    material?: string;
    pattern?: string;
    fitType?: string;
    sleeveType?: string;
    collarStyle?: string;
    length?: string;
}

// Clothing-specific specifications
export interface SizeChartRow {
    size: string;
    chest?: string;
    waist?: string;
    hips?: string;
    length?: string;
    shoulder?: string;
    sleeve?: string;
}

export interface ClothingSpecsData {
    sizeChart?: SizeChartRow[];
    fabricComposition?: { material: string; percentage: number }[];
    fitType?: string;
    careInstructions?: { wash?: string; dry?: string; iron?: string; bleach?: string };
    modelInfo?: { height?: string; wearingSize?: string };
    // New Amazon-style attributes
    sleeveType?: string;
    collarStyle?: string;
    neckStyle?: string;
    lengthType?: string;
    pattern?: string;
    department?: string;
}

export interface CreateProductData {
    name: string;
    brand: string;
    description: string;
    price: number;
    costPrice?: number;
    originalPrice?: number;
    discountPercentage?: number;
    mainCategory: string;
    subCategory?: string;
    childCategory?: string;
    tagCategories?: string[];
    stock?: number;
    lowStockThreshold?: number;
    maxOrderQuantity?: number;  // Max qty per order (Amazon-style)
    modelNumber?: string;       // Product model number
    image: string;
    images?: string[];
    isActive?: boolean;
    featured?: boolean;
    rating?: number;
    reviews?: number;
    seo?: SeoMetadata;
    specifications?: ProductSpecifications;
    clothingSpecs?: ClothingSpecsData;
}

export interface ProductVariant {
    _id?: string;
    product?: string;
    name: string;
    sku: string;
    price: number;
    costPrice?: number;
    originalPrice?: number;
    discountPercentage?: number;
    stock: number;
    image?: string; // Main image
    images?: string[]; // Image gallery
    specifications: Record<string, string>; // Dynamic specs: Color, Size, Material, Pattern, etc.
    tag?: string;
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
    costPrice?: number;
    stock: number;
    attributes?: Record<string, string>;
    image?: string;
    images?: string[];
    tag?: string;
    isActive?: boolean;
    originalPrice?: number;
    discountPercentage?: number;
}
