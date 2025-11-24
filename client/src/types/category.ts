// Category Type Definitions
export interface Category {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    image?: string;
    isActive: boolean;
    isMain?: boolean;
    parent?: string | Category; // Parent category (can be ID string or populated object)
    parentCategory?: string; // Alternative parent field name
    level?: number;
    productCount?: number;
    createdAt: string;
    updatedAt: string;
}

export interface CategoryHierarchy {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    image?: string;
    subcategories: Category[];
}

export interface CreateCategoryInput {
    name: string;
    description: string;
    image?: string;
    isMain?: boolean;
    parent?: string;
}

export interface UpdateCategoryInput {
    name?: string;
    description?: string;
    image?: string;
    isActive?: boolean;
}

export interface CategoryAPIResponse {
    success: boolean;
    category?: Category;
    categories?: Category[] | CategoryHierarchy[];
    message?: string;
}
