import { useState, useEffect } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { type DragEndEvent } from '@dnd-kit/core';
import {
    listCategories,
    deleteCategory,
    updateCategory,
    getCategoryDescendantsCount,
    getCategoryDescendants,
    reorderCategories,
    type Category,
} from '../services/categoryApi';

export interface DeleteConfirmState {
    id: string;
    name: string;
    descendantsCount: number;
    descendants: Category[];
    loading: boolean;
    showList: boolean;
}

export function useCategories() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState<DeleteConfirmState | null>(null);

    // Breadcrumb navigation
    const [selectedParent, setSelectedParent] = useState<Category | null>(null);
    const [selectedMain, setSelectedMain] = useState<Category | null>(null);

    async function loadCategories() {
        try {
            setLoading(true);
            setError(null);
            const data = await listCategories({ all: true });
            setCategories(data);
            setHasChanges(false);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load categories';
            setError(errorMessage);
            console.error('Error loading categories:', err);
        } finally {
            setLoading(false);
        }
    }

    // Load categories on mount
    useEffect(() => {
        loadCategories();
    }, []);

    async function handleDelete(id: string) {
        try {
            setDeletingId(id);
            await deleteCategory(id);
            await loadCategories();
            setShowDeleteConfirm(null);
            // Clear any previous errors on success
            setError(null);
        } catch (err) {
            let errorMessage = 'Failed to delete category';
            const error = err as { message?: string; response?: { status: number } };

            // Check for specific error types
            if (error.message) {
                errorMessage = error.message;
            }

            // Check if it's a permission error (403)
            if (error.response?.status === 403 || error.message?.includes('permission') || error.message?.includes('forbidden')) {
                errorMessage = '⚠️ Permission Denied: You do not have permission to delete categories. Please contact an administrator.';
            }
            // Check if it's a "has children" error
            else if (error.message?.includes('subcategory') || error.message?.includes('subcategories')) {
                errorMessage = `⚠️ ${error.message}`;
            }

            setError(errorMessage);
            console.error('Error deleting category:', err);
            setShowDeleteConfirm(null);
            setDeletingId(null);
        }
    }

    async function handleToggleActive(category: Category) {
        try {
            setUpdatingId(category._id);
            await updateCategory(category._id, { isActive: !category.isActive });
            await loadCategories();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update category';
            setError(errorMessage);
            console.error('Error updating category:', err);
        } finally {
            setUpdatingId(null);
        }
    }

    // Handle delete button click - fetch descendant count and list first
    async function handleDeleteClick(id: string, name: string) {
        try {
            // Show loading modal first
            setShowDeleteConfirm({ id, name, descendantsCount: 0, descendants: [], loading: true, showList: false });

            // Fetch both count and list
            const [count, descendants] = await Promise.all([
                getCategoryDescendantsCount(id),
                getCategoryDescendants(id)
            ]);

            // Update modal with count and list
            setShowDeleteConfirm({ id, name, descendantsCount: count, descendants, loading: false, showList: false });
        } catch (err) {
            console.error('Error fetching descendants:', err);
            // Show modal anyway with unknown count
            setShowDeleteConfirm({ id, name, descendantsCount: 0, descendants: [], loading: false, showList: false });
        }
    }

    // Helper to get parent ID as string
    function getParentId(category: Category): string | null {
        if (!category.parent && !category.parentCategory) return null;
        if (typeof category.parent === 'string') return category.parent;
        if (typeof category.parent === 'object' && category.parent !== null && category.parent) return category.parent._id;
        if (category.parentCategory) return category.parentCategory;
        return null;
    }

    // Get parent name
    function getParentName(category: Category): string {
        if (category.level === 0) return '-';

        if (category.parent && typeof category.parent === 'object' && category.parent !== null) {
            return category.parent.name;
        }

        const parentId = getParentId(category);
        if (!parentId) return '-';
        const parent = categories.find((c) => c._id === parentId);
        return parent?.name || '-';
    }

    // Get categories by level and sort by order
    const parentCategories = categories
        .filter((c) => c.level === 0)
        .sort((a, b) => (a.order || 0) - (b.order || 0));

    const mainCategories = selectedParent
        ? categories
            .filter((c) => c.level === 1 && getParentId(c) === selectedParent._id)
            .sort((a, b) => (a.order || 0) - (b.order || 0))
        : [];

    const subCategories = selectedMain
        ? categories
            .filter((c) => c.level === 2 && getParentId(c) === selectedMain._id)
            .sort((a, b) => (a.order || 0) - (b.order || 0))
        : [];

    // Determine what to display
    const currentView = selectedMain ? 'sub' : selectedParent ? 'main' : 'parent';
    const displayCategories =
        currentView === 'sub' ? subCategories :
            currentView === 'main' ? mainCategories :
                parentCategories;

    // Handle drag end
    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = displayCategories.findIndex((cat) => cat._id === active.id);
            const newIndex = displayCategories.findIndex((cat) => cat._id === over.id);

            // Reorder the display categories
            const reorderedCategories = arrayMove(displayCategories, oldIndex, newIndex);

            // Create a map of _id to new order for the reordered items
            const orderMap = new Map<string, number>();
            reorderedCategories.forEach((cat, index) => {
                orderMap.set(cat._id, index);
            });

            // Update all categories with new order
            const updatedCategories = categories.map((cat) => {
                if (orderMap.has(cat._id)) {
                    return { ...cat, order: orderMap.get(cat._id)! };
                }
                return cat;
            });

            setCategories(updatedCategories);
            setHasChanges(true);
        }
    }

    // Save order changes
    async function handleSaveOrder() {
        try {
            setSaving(true);
            setError(null);

            // Prepare updates for the current view
            const updates = displayCategories.map((cat, index) => ({
                id: cat._id,
                order: index,
            }));

            await reorderCategories(updates);
            setHasChanges(false);
            await loadCategories();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to save order';
            setError(errorMessage);
            console.error('Error saving order:', err);
        } finally {
            setSaving(false);
        }
    }

    return {
        categories,
        loading,
        error,
        setError,
        deletingId,
        updatingId,
        saving,
        hasChanges,
        showDeleteConfirm,
        setShowDeleteConfirm,
        selectedParent,
        setSelectedParent,
        selectedMain,
        setSelectedMain,
        loadCategories,
        handleDelete,
        handleToggleActive,
        handleDeleteClick,
        handleSaveOrder,
        handleDragEnd,
        getParentName,
        displayCategories,
        currentView
    };
}
