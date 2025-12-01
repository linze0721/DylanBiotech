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

export interface MainCategory {
    _id: string;
    name: string;
    slug: string;
    subcategories: Category[]; // Level 2 categories
}

export interface CategoryHierarchy {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    image?: string;
    mainCategories: MainCategory[]; // Level 1 categories with their Level 2 children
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
