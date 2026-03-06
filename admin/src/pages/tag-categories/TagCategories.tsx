// src/pages/TagCategories.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiPlus,
  FiRefreshCw,
  FiAlertCircle,
  FiCheckCircle,
  FiX,
  FiTag,
} from 'react-icons/fi';
import { DataTable, Button, ActionButton, type DataTableColumn } from '@dylan/ui';

import {
  listTagCategories,
  deleteTagCategory,
  updateTagCategory,
  type TagCategory,
} from '../../services/tagCategoryApi';
import AdminPageHeader from '../../components/common/AdminPageHeader';
import AdminSearchInput from '../../components/common/AdminSearchInput';
import AdminFilterSelect from '../../components/common/AdminFilterSelect';

export default function TagCategories() {
  const navigate = useNavigate();
  const [tags, setTags] = useState<TagCategory[]>([]);
  const [filteredTags, setFilteredTags] = useState<TagCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ id: string; name: string } | null>(null);

  // Load tags
  useEffect(() => {
    loadTags();
  }, []);

  // Filter tags
  useEffect(() => {
    let filtered = [...tags];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (tag) =>
          tag.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tag.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tag.slug.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus === 'active') {
      filtered = filtered.filter((tag) => tag.isActive);
    } else if (filterStatus === 'inactive') {
      filtered = filtered.filter((tag) => !tag.isActive);
    }

    setFilteredTags(filtered);
  }, [tags, searchTerm, filterStatus]);

  async function loadTags() {
    try {
      setLoading(true);
      setError(null);
      // Load all tags (both active and inactive) for admin
      const data = await listTagCategories({ all: true });
      setTags(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load tag categories';
      setError(errorMessage);
      console.error('Error loading tag categories:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      setDeletingId(id);
      await deleteTagCategory(id);
      await loadTags();
      setShowDeleteConfirm(null);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete tag category';
      setError(errorMessage);
      console.error('Error deleting tag category:', err);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleToggleActive(tag: TagCategory) {
    try {
      setUpdatingId(tag._id);
      await updateTagCategory(tag._id, { isActive: !tag.isActive });
      await loadTags();
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update tag category';
      setError(errorMessage);
      console.error('Error updating tag category:', err);
    } finally {
      setUpdatingId(null);
    }
  }

  function handleEdit(id: string) {
    navigate(`/admin/tag-categories/new?id=${id}`);
  }

  function getColorDisplay(color?: string): string {
    if (!color) return 'No color';
    if (color.startsWith('#')) return color;
    return color.charAt(0).toUpperCase() + color.slice(1);
  }

  const columns: DataTableColumn<TagCategory>[] = [
    {
      key: 'tag',
      label: 'Tag',
      render: (tag) => (
        <div className="flex items-center gap-3">
          {tag.icon ? (
            <img
              src={tag.icon}
              alt={tag.name}
              className="w-10 h-10 rounded-lg object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          ) : (
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-semibold"
              style={{
                backgroundColor: tag.color || '#6366f1',
              }}
            >
              {tag.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="text-sm font-medium text-text-primary">{tag.name}</div>
            {tag.description && (
              <div className="text-xs text-text-secondary line-clamp-1 max-w-xs">
                {tag.description}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'color',
      label: 'Color',
      render: (tag) => tag.color ? (
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded border border-border-subtle"
            style={{
              backgroundColor: tag.color.startsWith('#') ? tag.color : undefined,
            }}
          ></div>
          <span className="text-sm text-text-secondary">{getColorDisplay(tag.color)}</span>
        </div>
      ) : (
        <span className="text-sm text-text-secondary opacity-50">-</span>
      ),
    },
    {
      key: 'productCount',
      label: 'Products',
      render: (tag) => (
        <span className="text-sm text-text-secondary">{(tag as any).productCount || 0}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (tag) => (
        <Button
          variant="ghost"
          onClick={(e) => { e.stopPropagation(); handleToggleActive(tag); }}
          disabled={updatingId === tag._id}
          className={`badge transition-colors cursor-pointer min-h-0 h-auto px-2.5 py-0.5 rounded-full font-medium ${tag.isActive
            ? 'badge-success hover:bg-opacity-80'
            : 'badge-error hover:bg-opacity-80'
            } disabled:opacity-50`}
        >
          {updatingId === tag._id ? (
            <>
              <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current"></div>
              Updating...
            </>
          ) : tag.isActive ? (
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
        </Button>
      ),
    },
    {
      key: 'slug',
      label: 'Slug',
      render: (tag) => (
        <code className="text-xs text-text-secondary bg-surface-highlight px-2 py-1 rounded">
          {tag.slug}
        </code>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (tag) => (
        <div className="flex items-center justify-end gap-2">
          <ActionButton
            action="edit"
            onClick={() => handleEdit(tag._id)}
            title="Edit"
          />
          <ActionButton
            action="delete"
            onClick={() => setShowDeleteConfirm({ id: tag._id, name: tag.name })}
            title="Delete"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tag Categories"
        description="Manage product tags (Best Seller, New Arrival, etc.)"
        action={
          <Button
            onClick={() => navigate('/admin/tag-categories/new')}
            leftIcon={<FiPlus className="text-lg" />}
          >
            Add Tag Category
          </Button>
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
            <Button
              variant="ghost"
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800 p-2"
            >
              <FiX className="text-lg" />
            </Button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-surface rounded-xl border border-border-subtle p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <AdminSearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search tag categories..."
              sx={{ width: '100%' }}
            />
          </div>

          {/* Status Filter */}
          <AdminFilterSelect
            value={filterStatus}
            label="Status"
            onChange={(value) => setFilterStatus(value as 'all' | 'active' | 'inactive')}
            options={[
              { value: 'all', label: 'All Status' },
              { value: 'active', label: 'Active Only' },
              { value: 'inactive', label: 'Inactive Only' },
            ]}
            fullWidth
          />
        </div>

        {/* Refresh Button */}
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-text-secondary">
            Showing {filteredTags.length} of {tags.length} tag categories
          </p>
          <Button
            variant="ghost"
            onClick={loadTags}
            disabled={loading}
            className="text-sm text-text-secondary hover:text-text-primary hover:bg-surface-highlight px-3 py-1.5 min-h-0 h-auto"
            leftIcon={<FiRefreshCw className={`text-sm ${loading ? 'animate-spin' : ''}`} />}
          >
            Refresh
          </Button>
        </div>
      </div>

      {/* Tags Table */}
      <DataTable<TagCategory>
        columns={columns}
        data={filteredTags}
        rowKey={(tag) => tag._id}
        loading={loading && tags.length === 0}
        loadingMessage="Loading tag categories..."
        emptyIcon={<FiTag />}
        emptyTitle="No tag categories found"
        emptyMessage={tags.length === 0
          ? 'Get started by creating your first tag category'
          : 'Try adjusting your filters'}
        emptyAction={tags.length === 0 ? (
          <Button
            onClick={() => navigate('/admin/tag-categories/new')}
            leftIcon={<FiPlus className="text-lg" />}
          >
            Add Tag Category
          </Button>
        ) : undefined}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-surface rounded-xl p-6 max-w-md w-full mx-4 border border-border-subtle">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-100 rounded-lg">
                <FiAlertCircle className="text-red-600 text-xl" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">Delete Tag Category</h3>
            </div>
            <p className="text-text-secondary mb-6">
              Are you sure you want to delete <strong>{showDeleteConfirm.name}</strong>? This action
              cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => setShowDeleteConfirm(null)}
                className="text-text-secondary bg-surface-highlight hover:bg-border-subtle"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDelete(showDeleteConfirm.id)}
                disabled={deletingId === showDeleteConfirm.id}
                isLoading={deletingId === showDeleteConfirm.id}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
