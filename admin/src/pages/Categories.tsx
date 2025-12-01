import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiAlertCircle,
  FiX,
  FiGrid,
  FiTag,
  FiChevronRight,
  FiHome,
  FiCheckCircle,
  FiChevronDown,
  FiChevronUp,
  FiMove,
  FiSave,
} from 'react-icons/fi';
import {
  listCategories,
  deleteCategory,
  updateCategory,
  getCategoryDescendantsCount,
  getCategoryDescendants,
  reorderCategories,
  type Category,
} from '../services/categoryApi';
import AdminPageHeader from '../components/common/AdminPageHeader';

// ... (SortableCategoryCard and SortableTableRow components remain unchanged) ...

// Sortable Category Card Component
function SortableCategoryCard({ category, onEdit, onDelete, onClick }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-xl transition-all group relative"
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute top-2 left-2 p-2 cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
      >
        <FiMove className="text-lg" />
      </div>

      <div onClick={onClick} className="cursor-pointer">
        <div className="flex items-start justify-between mb-4 ml-10">
          <div className="flex-1">
            {category.image ? (
              <img
                src={category.image}
                alt={category.name}
                className="w-20 h-20 rounded-xl object-cover mb-4"
              />
            ) : (
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-4">
                <FiTag className="text-white text-3xl" />
              </div>
            )}
            <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">
              {category.name}
            </h3>
            {category.description && (
              <p className="text-sm text-slate-500 line-clamp-2 mb-3">
                {category.description}
              </p>
            )}
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${category.isActive
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
                }`}
            >
              {category.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-4 border-t border-slate-200">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(category._id);
            }}
            className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            <FiEdit2 className="text-sm" />
            Edit
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(category._id, category.name);
            }}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <FiTrash2 className="text-lg" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Sortable Table Row Component
function SortableTableRow({ category, onEdit, onDelete, onClick, getParentName, updatingId, handleToggleActive }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    backgroundColor: isDragging ? '#f1f5f9' : 'white',
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className={`hover:bg-slate-50 transition-colors ${category.level === 1 ? 'cursor-pointer' : ''}`}
    >
      <td className="px-6 py-4 whitespace-nowrap">
        <div
          {...attributes}
          {...listeners}
          className="inline-flex items-center cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 mr-3"
        >
          <FiMove className="text-lg" />
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center gap-3">
          {category.image ? (
            <img
              src={category.image}
              alt={category.name}
              className="w-12 h-12 rounded-lg object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-lg bg-slate-200 flex items-center justify-center">
              <FiTag className="text-slate-400 text-xl" />
            </div>
          )}
          <div>
            <div className="text-sm font-medium text-slate-900">{category.name}</div>
            {category.description && (
              <div className="text-xs text-slate-500 line-clamp-1 max-w-xs">
                {category.description}
              </div>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
        {getParentName(category)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleToggleActive(category);
          }}
          disabled={updatingId === category._id}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${category.isActive
            ? 'bg-green-100 text-green-800 hover:bg-green-200'
            : 'bg-red-100 text-red-800 hover:bg-red-200'
            } disabled:opacity-50`}
        >
          {updatingId === category._id ? (
            <>
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current"></div>
              Updating...
            </>
          ) : category.isActive ? (
            <>
              <FiCheckCircle className="text-xs" />
              Active
            </>
          ) : (
            <>
              <FiX className="text-xs" />
              Inactive
            </>
          )}
        </button>
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <code className="text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded">
          {category.slug}
        </code>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="flex items-center justify-end gap-2">
          {category.level === 1 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClick();
              }}
              className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded-lg transition-colors"
              title="View Subcategories"
            >
              <FiChevronRight className="text-lg" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(category._id);
            }}
            className="text-indigo-600 hover:text-indigo-900 p-2 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Edit"
          >
            <FiEdit2 className="text-lg" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(category._id, category.name);
            }}
            className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <FiTrash2 className="text-lg" />
          </button>
        </div>
      </td>
    </tr>
  );
}

export default function Categories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{
    id: string;
    name: string;
    descendantsCount: number;
    descendants: Category[];
    loading: boolean;
    showList: boolean;
  } | null>(null);

  // Breadcrumb navigation
  const [selectedParent, setSelectedParent] = useState<Category | null>(null);
  const [selectedMain, setSelectedMain] = useState<Category | null>(null);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 1,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load categories
  useEffect(() => {
    loadCategories();
  }, []);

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

  async function handleDelete(id: string) {
    try {
      setDeletingId(id);
      await deleteCategory(id);
      await loadCategories();
      setShowDeleteConfirm(null);
      // Clear any previous errors on success
      setError(null);
    } catch (err: any) {
      let errorMessage = 'Failed to delete category';

      // Check for specific error types
      if (err.message) {
        errorMessage = err.message;
      }

      // Check if it's a permission error (403)
      if (err.response?.status === 403 || err.message?.includes('permission') || err.message?.includes('forbidden')) {
        errorMessage = '⚠️ Permission Denied: You do not have permission to delete categories. Please contact an administrator.';
      }
      // Check if it's a "has children" error
      else if (err.message?.includes('subcategory') || err.message?.includes('subcategories')) {
        errorMessage = `⚠️ ${err.message}`;
      }

      setError(errorMessage);
      console.error('Error deleting category:', err);
      setShowDeleteConfirm(null);
    } finally {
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

  function handleEdit(id: string) {
    navigate(`/admin/categories/new?id=${id}`);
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
    if (typeof category.parent === 'object' && category.parent) return (category.parent as any)._id;
    if (category.parentCategory) return category.parentCategory;
    return null;
  }

  // Get parent name
  function getParentName(category: Category): string {
    if (category.level === 0) return '-';

    if (category.parent && typeof category.parent === 'object') {
      return (category.parent as any).name;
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
  function handleDragEnd(event: any) {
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

  if (loading && categories.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Categories"
        description="Manage your product categories"
        action={
          <div className="flex items-center gap-3">
            {hasChanges && (
              <button
                onClick={handleSaveOrder}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <FiSave className="text-lg" />
                    Save Order
                  </>
                )}
              </button>
            )}
            <button
              onClick={() => navigate('/admin/categories/new')}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <FiPlus className="text-lg" />
              Add Category
            </button>
          </div>
        }
      />

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FiAlertCircle className="text-red-600 text-xl" />
              <div>
                <h3 className="text-red-900 font-semibold">Error</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
              </div>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800"
            >
              <FiX className="text-lg" />
            </button>
          </div>
        </div>
      )}

      {/* Breadcrumb Navigation */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => {
              setSelectedParent(null);
              setSelectedMain(null);
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${!selectedParent ? 'bg-indigo-100 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-100'
              }`}
          >
            <FiHome className="text-sm" />
            All Categories
          </button>
          {selectedParent && (
            <>
              <FiChevronRight className="text-slate-400" />
              <button
                onClick={() => setSelectedMain(null)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${!selectedMain ? 'bg-indigo-100 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {selectedParent.name}
              </button>
            </>
          )}
          {selectedMain && (
            <>
              <FiChevronRight className="text-slate-400" />
              <span className="px-3 py-1.5 bg-indigo-100 text-indigo-700 font-semibold rounded-lg">
                {selectedMain.name}
              </span>
            </>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-slate-600">
            Level {currentView === 'parent' ? '0' : currentView === 'main' ? '1' : '2'} • {displayCategories.length} categories
          </p>
          <button
            onClick={loadCategories}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors disabled:opacity-50"
          >
            <FiRefreshCw className={`text-sm ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Categories Display */}
      {displayCategories.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <FiGrid className="text-4xl text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No categories found</h3>
          <p className="text-slate-600 mb-4">
            {categories.length === 0
              ? 'Get started by creating your first category'
              : 'No categories at this level'}
          </p>
        </div>
      ) : currentView === 'parent' ? (
        // Level 0: Large Cards with Drag and Drop
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={displayCategories.map((cat) => cat._id)} strategy={verticalListSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayCategories.map((category) => (
                <SortableCategoryCard
                  key={category._id}
                  category={category}
                  onEdit={handleEdit}
                  onDelete={handleDeleteClick}
                  onClick={() => setSelectedParent(category)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        // Level 1 & 2: Table with Drag and Drop
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider" style={{ width: '50px' }}>
                      Order
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Parent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Slug
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  <SortableContext items={displayCategories.map((cat) => cat._id)} strategy={verticalListSortingStrategy}>
                    {displayCategories.map((category) => (
                      <SortableTableRow
                        key={category._id}
                        category={category}
                        onEdit={handleEdit}
                        onDelete={handleDeleteClick}
                        onClick={() => {
                          if (category.level === 1) {
                            setSelectedMain(category);
                          }
                        }}
                        getParentName={getParentName}
                        updatingId={updatingId}
                        handleToggleActive={handleToggleActive}
                      />
                    ))}
                  </SortableContext>
                </tbody>
              </table>
            </div>
          </div>
        </DndContext>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <FiAlertCircle className="text-red-600 text-xl" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Delete Category</h3>
            </div>

            {showDeleteConfirm.loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                <p className="ml-3 text-slate-600">Checking for subcategories...</p>
              </div>
            ) : (
              <>
                <p className="text-slate-600 mb-4">
                  Are you sure you want to delete <strong>{showDeleteConfirm.name}</strong>?
                </p>

                {showDeleteConfirm.descendantsCount > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-2">
                      <FiAlertCircle className="text-yellow-600 text-lg mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-yellow-800 font-semibold text-sm">Warning: Cascade Deletion</p>
                        <p className="text-yellow-700 text-sm mt-1">
                          This category has <strong>{showDeleteConfirm.descendantsCount} subcategory(ies)</strong>.
                          Deleting this category will also permanently delete all its subcategories.
                        </p>

                        {/* Toggle to show list */}
                        <button
                          onClick={() => setShowDeleteConfirm(prev => prev ? { ...prev, showList: !prev.showList } : null)}
                          className="flex items-center gap-1 mt-2 text-yellow-700 hover:text-yellow-900 text-sm font-medium"
                        >
                          {showDeleteConfirm.showList ? (
                            <>
                              <FiChevronUp className="text-sm" />
                              Hide categories
                            </>
                          ) : (
                            <>
                              <FiChevronDown className="text-sm" />
                              Show {showDeleteConfirm.descendantsCount} categories
                            </>
                          )}
                        </button>

                        {/* List of categories */}
                        {showDeleteConfirm.showList && (
                          <div className="mt-3 max-h-48 overflow-y-auto bg-white rounded border border-yellow-200 p-2">
                            <ul className="space-y-1">
                              {showDeleteConfirm.descendants.map((cat, idx) => (
                                <li key={cat._id} className="text-xs text-slate-700 px-2 py-1 hover:bg-slate-50 rounded flex items-center gap-2">
                                  <span className="text-slate-400">#{idx + 1}</span>
                                  <FiTag className="text-slate-400 text-xs" />
                                  <span className="font-medium">{cat.name}</span>
                                  <span className="text-slate-400">({cat.level === 1 ? 'Main' : 'Sub'})</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <p className="text-slate-500 text-sm mb-6">
                  This action cannot be undone.
                </p>
              </>
            )}
            {!showDeleteConfirm.loading && (
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDelete(showDeleteConfirm.id)}
                  disabled={deletingId === showDeleteConfirm.id}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  {deletingId === showDeleteConfirm.id ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Deleting...
                    </>
                  ) : (
                    <>
                      Delete{showDeleteConfirm.descendantsCount > 0 && ` (${showDeleteConfirm.descendantsCount + 1} total)`}
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
