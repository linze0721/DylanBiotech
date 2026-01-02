// src/pages/AddCategory.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FiSave,
  FiX,
  FiUpload,
  FiAlertCircle,
  FiCheckCircle,
  FiRefreshCw,
  FiImage,
} from 'react-icons/fi';
import {
  createCategoryWithFile,
  createCategory,
  updateCategoryWithFile,
  updateCategory,
  getCategoryById,
  listCategories,
  type Category,
  type CreateCategoryData,
  type UpdateCategoryData,
} from '../../services/categoryApi';
import AdminPageHeader from '../../components/common/AdminPageHeader';
import { isValidImageUrl, validateImageFile, getImagePreview as getImagePreviewUtil } from '../../utils/imageValidation';

interface FormErrors {
  [key: string]: string;
}

export default function AddCategory() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const categoryId = searchParams.get('id');

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!categoryId);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form data
  const [formData, setFormData] = useState<CreateCategoryData>({
    name: '',
    description: '',
    image: '',
    isMain: true,
    parent: undefined,
    isActive: true,
  });

  // Category level: 0 = Parent, 1 = Main, 2 = Sub
  const [categoryLevel, setCategoryLevel] = useState(0);

  // File upload
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [mainCategories, setMainCategories] = useState<Category[]>([]);
  const [filteredMainCategories, setFilteredMainCategories] = useState<Category[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string>('');

  // Form errors
  const [errors, setErrors] = useState<FormErrors>({});

  // Load category if editing
  useEffect(() => {
    async function loadCategory() {
      if (!categoryId) {
        setInitialLoading(false);
        return;
      }

      try {
        setInitialLoading(true);
        setError(null);
        const category = await getCategoryById(categoryId);
        if (!category) {
          setError('Category not found');
          navigate('/admin/categories');
          return;
        }

        // Determine level based on category.level
        setCategoryLevel(category.level);

        // If level 2, we need to find the grandparent
        if (category.level === 2) {
          const parentId = typeof category.parent === 'object' ? category.parent._id : category.parent;
          if (parentId) {
            const parentCat = await getCategoryById(parentId);
            if (parentCat && parentCat.parent) {
              const grandParentId = typeof parentCat.parent === 'object' ? parentCat.parent._id : parentCat.parent;
              setSelectedParentId(grandParentId || '');
            }
          }
        } else if (category.level === 1) {
          const parentId = typeof category.parent === 'object' ? category.parent._id : category.parent;
          setSelectedParentId(parentId || '');
        }

        setFormData({
          name: category.name,
          description: category.description || '',
          image: category.image || '',
          isMain: category.level === 0,
          parent:
            typeof category.parent === 'object' && category.parent !== null
              ? (category.parent as any)._id
              : category.parent || category.parentCategory,
          isActive: category.isActive,
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load category';
        setError(errorMessage);
        console.error('Error loading category:', err);
      } finally {
        setInitialLoading(false);
      }
    }

    loadCategory();
  }, [categoryId, navigate]);

  // Load all categories
  useEffect(() => {
    async function loadAllCategories() {
      try {
        const allCategories = await listCategories({ all: true });
        const parents = allCategories.filter((cat) => cat.level === 0 && cat.isActive);
        const mains = allCategories.filter((cat) => cat.level === 1 && cat.isActive);
        setParentCategories(parents);
        setMainCategories(mains);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    }
    loadAllCategories();
  }, []);

  // Filter main categories when parent is selected
  useEffect(() => {
    if (selectedParentId) {
      const filtered = mainCategories.filter((cat) => {
        const parentId = typeof cat.parent === 'object' ? cat.parent._id : cat.parent;
        return parentId === selectedParentId;
      });
      setFilteredMainCategories(filtered);
    } else {
      setFilteredMainCategories([]);
    }
  }, [selectedParentId, mainCategories]);

  // Handle level change
  const handleLevelChange = (level: number) => {
    setCategoryLevel(level);
    setFormData((prev) => ({
      ...prev,
      isMain: level === 0,
      parent: undefined,
    }));
    setSelectedParentId('');
    if (errors.parent) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.parent;
        return newErrors;
      });
    }
  };

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? checked
          : type === 'number'
            ? parseFloat(value) || 0
            : name === 'parent' && value === ''
              ? undefined
              : value,
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  // Handle image file upload
  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const errorMsg = validateImageFile(file);
      if (errorMsg) {
        setError(errorMsg);
        return;
      }
      setImageFile(file);
      setFormData((prev) => ({ ...prev, image: '' }));
      if (errors.image) {
        setErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.image;
          return newErrors;
        });
      }
    }
  };

  // Handle image URL change
  const handleImageUrlChange = (url: string) => {
    setFormData((prev) => ({ ...prev, image: url }));
    if (url) {
      setImageFile(null);
    }
    if (errors.image) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.image;
        return newErrors;
      });
    }
  };

  // Get image preview URL
  const getImagePreview = (): string | null => {
    return getImagePreviewUtil(imageFile, formData.image || '');
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Category name is required';
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Category name cannot exceed 100 characters';
    }

    if (formData.description.trim().length > 0 && formData.description.trim().length > 500) {
      newErrors.description = 'Description cannot exceed 500 characters';
    }

    // Level 0 (Parent) should not have a parent
    if (categoryLevel === 0 && formData.parent) {
      newErrors.parent = 'Parent categories cannot have a parent';
    }

    // Level 1 (Main) and Level 2 (Sub) must have a parent
    if ((categoryLevel === 1 || categoryLevel === 2) && !formData.parent) {
      newErrors.parent = 'This category level requires a parent category';
    }

    if (formData.image && !isValidImageUrl(formData.image)) {
      newErrors.image = 'Please enter a valid image URL';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateForm()) {
      setError('Please fix the errors in the form');
      return;
    }

    try {
      setLoading(true);

      if (imageFile) {
        const formDataToSend = new FormData();
        formDataToSend.append('name', formData.name.trim());
        formDataToSend.append('description', formData.description.trim());
        formDataToSend.append('isMain', (categoryLevel === 0).toString());
        if (formData.parent) {
          formDataToSend.append('parent', formData.parent);
        }
        formDataToSend.append('isActive', (formData.isActive ?? true).toString());
        formDataToSend.append('image', imageFile);

        if (categoryId) {
          await updateCategoryWithFile(categoryId, formDataToSend);
        } else {
          await createCategoryWithFile(formDataToSend);
        }
      } else {
        const dataToSend: CreateCategoryData | UpdateCategoryData = {
          name: formData.name.trim(),
          description: formData.description.trim(),
          isMain: categoryLevel === 0,
          parent: formData.parent,
          isActive: formData.isActive ?? true,
        };

        if (formData.image) {
          dataToSend.image = formData.image.trim();
        }

        if (categoryId) {
          await updateCategory(categoryId, dataToSend);
        } else {
          await createCategory(dataToSend);
        }
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/admin/categories');
      }, 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save category';
      setError(errorMessage);
      console.error('Error saving category:', err);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-slate-600">Loading category...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      {/* Header */}
      <AdminPageHeader
        title={categoryId ? 'Edit Category' : 'Add Category'}
        description={categoryId ? 'Update category information' : 'Create a new product category'}
        action={
          <button
            onClick={() => navigate('/admin/categories')}
            className="flex items-center gap-2 px-4 py-2 text-text-secondary bg-surface-highlight rounded-lg hover:bg-border-subtle transition-colors"
          >
            <FiX className="text-lg" />
            Cancel
          </button>
        }
      />

      {/* Success Message */}
      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4">
          <div className="flex items-center gap-3">
            <FiCheckCircle className="text-green-600 text-xl" />
            <div>
              <h3 className="text-green-900 font-semibold">Success!</h3>
              <p className="text-green-700 text-sm mt-1">
                Category {categoryId ? 'updated' : 'created'} successfully. Redirecting...
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-4">
          <div className="flex items-center gap-3">
            <FiAlertCircle className="text-red-600 text-xl" />
            <div>
              <h3 className="text-red-900 font-semibold">Error</h3>
              <p className="text-red-700 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-surface rounded-xl border border-border-subtle p-6 space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-text-primary">Basic Information</h2>

          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-text-secondary mb-2">
              Category Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg bg-background text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent ${errors.name ? 'border-red-300' : 'border-border-subtle'
                }`}
              placeholder="e.g., Men, Topwear, T-Shirts"
              maxLength={100}
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
            <p className="mt-1 text-xs text-slate-500">{formData.name.length}/100 characters</p>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-text-secondary mb-2">
              Description <span className="text-text-secondary font-normal opacity-70">(Optional)</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className={`w-full px-4 py-2 border rounded-lg bg-background text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent ${errors.description ? 'border-red-300' : 'border-border-subtle'
                }`}
              placeholder="Describe this category..."
              maxLength={500}
            />
            {errors.description && <p className="mt-1 text-sm text-red-600">{errors.description}</p>}
            <p className="mt-1 text-xs text-slate-500">
              {formData.description.length}/500 characters
            </p>
          </div>
        </div>

        {/* Category Level */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-text-primary">Category Level</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Level 0: Parent Category */}
            <div
              onClick={() => handleLevelChange(0)}
              className={`cursor-pointer relative flex flex-col p-4 rounded-xl border-2 transition-all ${categoryLevel === 0
                ? 'border-primary bg-secondary/50'
                : 'border-border-subtle hover:border-text-secondary/30 hover:bg-surface-highlight'
                }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="radio"
                  name="categoryLevel"
                  checked={categoryLevel === 0}
                  onChange={() => { }}
                  className="h-4 w-4 text-primary border-slate-300 focus:ring-primary"
                />
                <label className="font-medium text-text-primary cursor-pointer">Parent (Level 0)</label>
              </div>
              <p className="text-sm text-text-secondary ml-6">
                Top-level category<br />(e.g., Men, Women, Kids)
              </p>
            </div>

            {/* Level 1: Main Category */}
            <div
              onClick={() => handleLevelChange(1)}
              className={`cursor-pointer relative flex flex-col p-4 rounded-xl border-2 transition-all ${categoryLevel === 1
                ? 'border-primary bg-secondary/50'
                : 'border-border-subtle hover:border-text-secondary/30 hover:bg-surface-highlight'
                }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="radio"
                  name="categoryLevel"
                  checked={categoryLevel === 1}
                  onChange={() => { }}
                  className="h-4 w-4 text-primary border-slate-300 focus:ring-primary"
                />
                <label className="font-medium text-text-primary cursor-pointer">Main (Level 1)</label>
              </div>
              <p className="text-sm text-text-secondary ml-6">
                Under a parent<br />(e.g., Topwear, Bottomwear)
              </p>
            </div>

            {/* Level 2: Sub Category */}
            <div
              onClick={() => handleLevelChange(2)}
              className={`cursor-pointer relative flex flex-col p-4 rounded-xl border-2 transition-all ${categoryLevel === 2
                ? 'border-primary bg-secondary/20'
                : 'border-border-subtle hover:border-text-secondary/30 hover:bg-surface-highlight'
                }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="radio"
                  name="categoryLevel"
                  checked={categoryLevel === 2}
                  onChange={() => { }}
                  className="h-4 w-4 text-primary border-border-subtle focus:ring-primary"
                />
                <label className="font-medium text-text-primary cursor-pointer">Sub (Level 2)</label>
              </div>
              <p className="text-sm text-text-secondary ml-6">
                Under a main category<br />(e.g., T-Shirts, Jeans)
              </p>
            </div>
          </div>

          {/* Parent Selection for Level 1 */}
          {categoryLevel === 1 && (
            <div className="animate-in slide-in-from-top-2 fade-in duration-200">
              <label htmlFor="parent" className="block text-sm font-medium text-text-secondary mb-2">
                Select Parent Category <span className="text-red-500">*</span>
              </label>
              <select
                id="parent"
                name="parent"
                value={formData.parent || ''}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg bg-background text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent ${errors.parent ? 'border-red-300' : 'border-border-subtle'
                  }`}
              >
                <option value="">-- Select Parent Category --</option>
                {parentCategories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {errors.parent && <p className="mt-1 text-sm text-red-600">{errors.parent}</p>}
              {parentCategories.length === 0 && (
                <div className="mt-2 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-lg flex items-center gap-2">
                  <FiAlertCircle />
                  No parent categories found. Please create a parent category (Level 0) first.
                </div>
              )}
            </div>
          )}

          {/* Parent Selection for Level 2 (Two dropdowns: Parent then Main) */}
          {categoryLevel === 2 && (
            <div className="space-y-4 animate-in slide-in-from-top-2 fade-in duration-200">
              <div>
                <label htmlFor="grandParent" className="block text-sm font-medium text-text-secondary mb-2">
                  Select Parent Category <span className="text-red-500">*</span>
                </label>
                <select
                  id="grandParent"
                  value={selectedParentId}
                  onChange={(e) => {
                    setSelectedParentId(e.target.value);
                    setFormData((prev) => ({ ...prev, parent: undefined }));
                  }}
                  className="w-full px-4 py-2 border border-border-subtle rounded-lg bg-background text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">-- Select Parent --</option>
                  {parentCategories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {selectedParentId && (
                <div>
                  <label htmlFor="parent" className="block text-sm font-medium text-text-secondary mb-2">
                    Select Main Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="parent"
                    name="parent"
                    value={formData.parent || ''}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border rounded-lg bg-background text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent ${errors.parent ? 'border-red-300' : 'border-border-subtle'
                      }`}
                  >
                    <option value="">-- Select Main Category --</option>
                    {filteredMainCategories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.parent && <p className="mt-1 text-sm text-red-600">{errors.parent}</p>}
                  {filteredMainCategories.length === 0 && (
                    <div className="mt-2 p-3 bg-yellow-50 text-yellow-700 text-sm rounded-lg flex items-center gap-2">
                      <FiAlertCircle />
                      No main categories found under the selected parent. Please create a main category (Level 1) first.
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Image */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-text-primary">Category Image</h2>

          {/* Image Preview */}
          {getImagePreview() && (
            <div className="relative w-48 h-48 border border-border-subtle rounded-lg overflow-hidden">
              <img
                src={getImagePreview()!}
                alt="Category preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setFormData((prev) => ({ ...prev, image: '' }));
                }}
                className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
              >
                <FiX className="text-sm" />
              </button>
            </div>
          )}

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-2">Upload Image</label>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 px-4 py-2 bg-surface-highlight text-text-primary border border-border-subtle rounded-lg hover:bg-border-subtle cursor-pointer transition-colors">
                <FiUpload className="text-lg" />
                Choose File
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFile}
                  className="hidden"
                />
              </label>
              {imageFile && <span className="text-sm text-text-secondary">{imageFile.name}</span>}
            </div>
            <p className="mt-1 text-xs text-text-secondary">Max size: 10MB. Supported formats: JPG, PNG, GIF</p>
          </div>

          {/* Or Image URL */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-text-secondary opacity-50">OR</span>
            </div>
            <div className="border-t border-border-subtle my-4"></div>
          </div>

          <div>
            <label htmlFor="image" className="block text-sm font-medium text-text-secondary mb-2">
              Image URL
            </label>
            <div className="relative">
              <FiImage className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary opacity-50" />
              <input
                type="url"
                id="image"
                name="image"
                value={formData.image}
                onChange={(e) => handleImageUrlChange(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg bg-background text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent ${errors.image ? 'border-red-300' : 'border-border-subtle'
                  }`}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            {errors.image && <p className="mt-1 text-sm text-red-600">{errors.image}</p>}
            <p className="mt-1 text-xs text-text-secondary">Enter a direct URL to an image</p>
          </div>
        </div>

        {/* Status */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-text-primary">Status</h2>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              name="isActive"
              checked={formData.isActive ?? true}
              onChange={handleChange}
              className="w-5 h-5 text-primary border-border-subtle rounded focus:ring-primary"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-text-secondary">
              Category is active (visible to customers)
            </label>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-subtle">
          <button
            type="button"
            onClick={() => navigate('/admin/categories')}
            className="px-6 py-2 text-text-secondary bg-surface-highlight rounded-lg hover:bg-border-subtle transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <FiRefreshCw className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <FiSave />
                {categoryId ? 'Update Category' : 'Create Category'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
