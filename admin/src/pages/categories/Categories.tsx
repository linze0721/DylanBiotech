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
import { type Category } from '../../services/categoryApi';
import AdminPageHeader from '../../components/common/AdminPageHeader';
import { useCategories } from '../../hooks/useCategories';

// Sortable Category Card Component
function SortableCategoryCard({ category, onEdit, onDelete, onClick }: {
  category: Category;
  onEdit: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onClick: () => void;
}) {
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
      className="bg-surface rounded-xl border border-border-subtle p-6 hover:shadow-xl transition-all group relative"
    >
      <div
        {...attributes}
        {...listeners}
        className="absolute top-2 left-2 p-2 cursor-grab active:cursor-grabbing text-text-secondary hover:text-text-primary hover:bg-surface-highlight rounded-lg"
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
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mb-4">
                <FiTag className="text-white text-3xl" />
              </div>
            )}
            <h3 className="text-xl font-bold text-text-primary mb-2 group-hover:text-primary transition-colors">
              {category.name}
            </h3>
            {category.description && (
              <p className="text-sm text-text-secondary line-clamp-2 mb-3">
                {category.description}
              </p>
            )}
            <span
              className={`badge ${category.isActive ? 'badge-success' : 'badge-error'}`}
            >
              {category.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-4 border-t border-border-subtle">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(category._id);
            }}
            className="flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm text-primary bg-secondary rounded-lg hover:bg-secondary/80 transition-colors"
          >
            <FiEdit2 className="text-sm" />
            Edit
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(category._id, category.name);
            }}
            className="p-2 text-red-600 hover:bg-red-50/10 rounded-lg transition-colors"
          >
            <FiTrash2 className="text-lg" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Sortable Table Row Component
function SortableTableRow({ category, onEdit, onDelete, onClick, getParentName, updatingId, handleToggleActive }: {
  category: Category;
  onEdit: (id: string) => void;
  onDelete: (id: string, name: string) => void;
  onClick: () => void;
  getParentName: (category: Category) => string;
  updatingId: string | null;
  handleToggleActive: (category: Category) => void;
}) {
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
    backgroundColor: isDragging ? 'var(--surface-highlight)' : 'var(--surface)',
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className={`hover:bg-surface-highlight transition-colors ${category.level === 1 ? 'cursor-pointer' : ''}`}
    >
      <td className="px-6 py-4 whitespace-nowrap">
        <div
          {...attributes}
          {...listeners}
          className="inline-flex items-center cursor-grab active:cursor-grabbing text-text-secondary hover:text-text-primary mr-3"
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
            <div className="w-12 h-12 rounded-lg bg-surface-highlight flex items-center justify-center">
              <FiTag className="text-text-secondary text-xl opacity-50" />
            </div>
          )}
          <div>
            <div className="text-sm font-medium text-text-primary">{category.name}</div>
            {category.description && (
              <div className="text-xs text-text-secondary line-clamp-1 max-w-xs">
                {category.description}
              </div>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary">
        {getParentName(category)}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleToggleActive(category);
          }}
          disabled={updatingId === category._id}
          className={`badge transition-colors cursor-pointer ${category.isActive
            ? 'badge-success hover:bg-opacity-80'
            : 'badge-error hover:bg-opacity-80'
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
        <code className="text-xs text-text-secondary bg-surface-highlight px-2 py-1 rounded">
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
              className="text-primary hover:text-accent p-2 hover:bg-secondary rounded-lg transition-colors"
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
            className="text-primary hover:text-accent p-2 hover:bg-secondary rounded-lg transition-colors"
            title="Edit"
          >
            <FiEdit2 className="text-lg" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(category._id, category.name);
            }}
            className="text-red-500 hover:text-red-400 p-2 hover:bg-red-50/10 rounded-lg transition-colors"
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

  const {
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
  } = useCategories();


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

  function handleEdit(id: string) {
    navigate(`/admin/categories/new?id=${id}`);
  }

  if (loading && categories.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-text-secondary">Loading categories...</p>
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
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors"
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
      <div className="bg-surface rounded-xl border border-border-subtle p-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => {
              setSelectedParent(null);
              setSelectedMain(null);
            }}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${!selectedParent ? 'bg-secondary text-primary font-semibold' : 'text-text-secondary hover:bg-surface-highlight'
              }`}
          >
            <FiHome className="text-sm" />
            All Categories
          </button>
          {selectedParent && (
            <>
              <FiChevronRight className="text-text-secondary" />
              <button
                onClick={() => setSelectedMain(null)}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors ${!selectedMain ? 'bg-secondary text-primary font-semibold' : 'text-text-secondary hover:bg-surface-highlight'
                  }`}
              >
                {selectedParent.name}
              </button>
            </>
          )}
          {selectedMain && (
            <>
              <FiChevronRight className="text-text-secondary" />
              <span className="px-3 py-1.5 bg-secondary text-primary font-semibold rounded-lg">
                {selectedMain.name}
              </span>
            </>
          )}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-text-secondary">
            Level {currentView === 'parent' ? '0' : currentView === 'main' ? '1' : '2'} • {displayCategories.length} categories
          </p>
          <button
            onClick={loadCategories}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-highlight rounded-lg transition-colors disabled:opacity-50"
          >
            <FiRefreshCw className={`text-sm ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Categories Display */}
      {displayCategories.length === 0 ? (
        <div className="bg-surface rounded-xl border border-border-subtle p-12 text-center">
          <FiGrid className="text-4xl text-text-secondary opacity-50 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-text-primary mb-2">No categories found</h3>
          <p className="text-text-secondary mb-4">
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
          <div className="bg-surface rounded-xl border border-border-subtle overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-surface-highlight border-b border-border-subtle">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider" style={{ width: '50px' }}>
                      Order
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">
                      Parent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-text-secondary uppercase tracking-wider">
                      Slug
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-text-secondary uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-surface divide-y divide-border-subtle">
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
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-surface rounded-xl p-6 max-w-md w-full mx-4 border border-border-subtle">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <FiAlertCircle className="text-red-600 text-xl" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">Delete Category</h3>
            </div>

            {showDeleteConfirm.loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                <p className="ml-3 text-text-secondary">Checking for subcategories...</p>
              </div>
            ) : (
              <>
                <p className="text-text-secondary mb-4">
                  Are you sure you want to delete <strong>{showDeleteConfirm.name}</strong>?
                </p>

                {showDeleteConfirm.descendantsCount > 0 && (
                  <div className="alert alert-warning mb-4">
                    <div className="flex items-start gap-2">
                      <FiAlertCircle className="text-lg mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-semibold text-sm">Warning: Cascade Deletion</p>
                        <p className="text-sm mt-1 opacity-90">
                          This category has <strong>{showDeleteConfirm.descendantsCount} subcategory(ies)</strong>.
                          Deleting this category will also permanently delete all its subcategories.
                        </p>

                        {/* Toggle to show list */}
                        <button
                          onClick={() => setShowDeleteConfirm(prev => prev ? { ...prev, showList: !prev.showList } : null)}
                          className="flex items-center gap-1 mt-2 font-medium text-sm hover:opacity-80 transition-opacity"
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

                <p className="text-text-secondary text-sm mb-6">
                  This action cannot be undone.
                </p>
              </>
            )}
            {!showDeleteConfirm.loading && (
              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="px-4 py-2 text-text-secondary bg-surface-highlight rounded-lg hover:bg-border-subtle transition-colors"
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
