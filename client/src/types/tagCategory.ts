// src/types/tagCategory.ts
export interface TagCategory {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    color?: string;
    icon?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
