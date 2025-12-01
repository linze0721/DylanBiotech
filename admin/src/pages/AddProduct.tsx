// src/pages/AddProduct.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  FiSave,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import { createProductWithFiles, createVariantWithFiles, updateVariantWithFiles, getProduct, updateProduct, getProductVariants } from '../services/productApi';
import type { CreateProductData, ProductVariant } from '../types/product';
import {
  getMainCategories,
  getSubCategories,
  getChildCategories,
  type Category,
} from '../services/categoryApi';
import { getActiveTagCategories, type TagCategory } from '../services/tagCategoryApi';

// Import new components
import { ProductBasicInfo } from '../components/product/ProductBasicInfo';
import { ProductPricing } from '../components/product/ProductPricing';
import { ProductCategories } from '../components/product/ProductCategories';
import { ProductMedia } from '../components/product/ProductMedia';
import { ProductVariants } from '../components/product/ProductVariants';
import { ProductInventory } from '../components/product/ProductInventory';

interface FormErrors {
  [key: string]: string;
}

export default function AddProduct() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Form data
  const [formData, setFormData] = useState<CreateProductData>({
    name: '',
    brand: '',
    description: '',
    price: 0,
    mainCategory: '',
    subCategory: '',
    childCategory: '',
    tagCategories: [],
    stock: 0,
    originalPrice: undefined,
    discountPercentage: undefined,
    image: '',
    images: [],
    isActive: true,
    featured: false,
  });

  // File uploads
  const [mainImageFile, setMainImageFile] = useState<File | null>(null);
  const [additionalImageFiles, setAdditionalImageFiles] = useState<(File | null)[]>([]);
  const [variantImageFiles, setVariantImageFiles] = useState<{ [key: number]: File | null }>({});

  // Dropdown data
  const [mainCategories, setMainCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [childCategories, setChildCategories] = useState<Category[]>([]);
  const [tagCategories, setTagCategories] = useState<TagCategory[]>([]);

  // Form errors
  const [errors, setErrors] = useState<FormErrors>({});

  // Variant state
  const [hasVariants, setHasVariants] = useState(false);
  const [variants, setVariants] = useState<ProductVariant[]>([]);

  // Load dropdown data and product data if in edit mode
  useEffect(() => {
    async function loadData() {
      try {
        const [mainCats, tagCats] = await Promise.all([
          getMainCategories(),
          getActiveTagCategories(),
        ]);
        setMainCategories(mainCats);
        setTagCategories(tagCats);

        if (id) {
          setLoading(true);
          const product = await getProduct(id);

          // Populate form data
          setFormData({
            name: product.name,
            brand: product.brand,
            description: product.description,
            price: product.originalPrice || product.price, // Load base price for editing
            mainCategory: typeof product.mainCategory === 'object' ? product.mainCategory._id : product.mainCategory,
            subCategory: typeof product.subCategory === 'object' && product.subCategory !== null ? product.subCategory._id : product.subCategory || '',
            childCategory: typeof product.childCategory === 'object' && product.childCategory !== null ? product.childCategory._id : product.childCategory || '',
            tagCategories: Array.isArray(product.tagCategories)
              ? product.tagCategories.map((t: any) => typeof t === 'object' ? t._id : t)
              : [],
            stock: product.stock,
            originalPrice: product.originalPrice,
            discountPercentage: product.discountPercentage,
            image: product.image,
            images: product.images || [],
            isActive: product.isActive,
            featured: product.featured,
            rating: product.rating,
            reviews: product.reviews,
          });

          // Load variants if any
          try {
            const variantsData = await getProductVariants(id);
            if (variantsData.length > 0) {
              setHasVariants(true);
              setVariants(variantsData.map(v => ({
                ...v,
                price: v.originalPrice || v.price, // Load base price for editing
                errors: {}
              })));
            }
          } catch (err) {
            console.error('Failed to load variants:', err);
          }

          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
        setError('Failed to load form data. Please refresh the page.');
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  // Load sub categories when main category changes
  useEffect(() => {
    async function loadSubCategories() {
      if (formData.mainCategory) {
        try {
          const subs = await getSubCategories(formData.mainCategory);
          setSubCategories(subs);
          // Reset sub category if it's not in the new list
          if (formData.subCategory && !subs.find((s) => s._id === formData.subCategory)) {
            setFormData((prev) => ({ ...prev, subCategory: '', childCategory: '' }));
          }
        } catch (err) {
          console.error('Failed to load sub categories:', err);
        }
      } else {
        setSubCategories([]);
        setFormData((prev) => ({ ...prev, subCategory: '', childCategory: '' }));
      }
    }
    loadSubCategories();
  }, [formData.mainCategory]);

  // Load child categories when sub category changes
  useEffect(() => {
    async function loadChildCategories() {
      if (formData.subCategory) {
        try {
          const children = await getChildCategories(formData.subCategory);
          setChildCategories(children);
          // Reset child category if it's not in the new list
          if (formData.childCategory && !children.find((c) => c._id === formData.childCategory)) {
            setFormData((prev) => ({ ...prev, childCategory: '' }));
          }
        } catch (err) {
          console.error('Failed to load child categories:', err);
        }
      } else {
        setChildCategories([]);
        setFormData((prev) => ({ ...prev, childCategory: '' }));
      }
    }
    loadChildCategories();
  }, [formData.subCategory]);

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Product name is required';
    } else if (formData.name.trim().length > 200) {
      newErrors.name = 'Product name cannot exceed 200 characters';
    }

    if (!formData.brand.trim()) {
      newErrors.brand = 'Brand is required';
    } else if (formData.brand.trim().length > 100) {
      newErrors.brand = 'Brand name cannot exceed 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Description must be at least 10 characters';
    } else if (formData.description.trim().length > 5000) {
      newErrors.description = 'Description cannot exceed 5000 characters';
    }

    if (formData.price < 0) {
      newErrors.price = 'Price must be positive';
    } else if (formData.price > 1000000) {
      newErrors.price = 'Price cannot exceed $1,000,000';
    }

    if (!formData.mainCategory) {
      newErrors.mainCategory = 'Main category is required';
    }

    const stockValue = formData.stock ?? 0;
    if (stockValue < 0) {
      newErrors.stock = 'Stock cannot be negative';
    } else if (stockValue > 1000000) {
      newErrors.stock = 'Stock cannot exceed 1,000,000';
    }

    // Main image validation - optional
    if (!mainImageFile && formData.image.trim() && !isValidImageUrl(formData.image)) {
      newErrors.image = 'Please enter a valid image URL';
    }

    // Validate additional images
    if (formData.images && formData.images.length > 0) {
      formData.images.forEach((img, index) => {
        if (!isValidImageUrl(img)) {
          newErrors[`images.${index}`] = 'Please enter a valid image URL';
        }
      });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate image URL
  const isValidImageUrl = (url: string): boolean => {
    if (!url.trim()) return false;
    try {
      const urlObj = new URL(url);

      // Check protocol
      if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
        return false;
      }

      // Allow known image CDN domains
      const knownImageCDNs = [
        'cloudinary.com',
        'unsplash.com',
        'images.unsplash.com',
        'pexels.com',
        'images.pexels.com',
        'pixabay.com',
        'imgur.com',
        'i.imgur.com',
      ];

      // Check if it's from a known CDN
      if (knownImageCDNs.some(cdn => urlObj.hostname.includes(cdn))) {
        return true;
      }

      // Check for data URIs
      if (url.includes('data:image')) {
        return true;
      }

      // Check if the URL or pathname ends with an image extension
      const imageExtensionRegex = /\.(jpg|jpeg|png|gif|webp|svg|bmp|ico)(\?.*)?$/i;
      const hasImageExtension = imageExtensionRegex.test(url) || imageExtensionRegex.test(urlObj.pathname);

      if (hasImageExtension) {
        return true;
      }

      return false;
    } catch (error) {
      return false;
    }
  };

  // Handle input change
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | any
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) || 0 : value,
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

  // Handle tag category toggle
  const handleTagToggle = (tagId: string) => {
    setFormData((prev) => {
      const currentTags = prev.tagCategories || [];
      const newTags = currentTags.includes(tagId)
        ? currentTags.filter((id) => id !== tagId)
        : [...currentTags, tagId];

      // Limit to 20 tags
      if (newTags.length > 20) {
        setError('Cannot select more than 20 tag categories');
        return prev;
      }

      return { ...prev, tagCategories: newTags };
    });
  };

  // Add additional image
  const handleAddImage = () => {
    if ((formData.images?.length || 0) >= 10) {
      setError('Cannot add more than 10 images');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      images: [...(prev.images || []), ''],
    }));
    // Add empty slot for file
    setAdditionalImageFiles((prev) => [...prev, null]);
  };

  // Remove additional image
  const handleRemoveImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images?.filter((_, i) => i !== index) || [],
    }));
    // Remove corresponding file
    setAdditionalImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Update additional image URL
  const handleImageUrlChange = (index: number, url: string) => {
    setFormData((prev) => {
      const newImages = [...(prev.images || [])];
      newImages[index] = url;
      return { ...prev, images: newImages };
    });
    // Clear file if URL is provided
    setAdditionalImageFiles((prev) => {
      const newFiles = [...prev];
      newFiles[index] = null;
      return newFiles;
    });
  };

  // Handle main image file upload
  const handleMainImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size must be less than 10MB');
        return;
      }
      setMainImageFile(file);
      // Clear URL if file is selected
      setFormData((prev) => ({ ...prev, image: '' }));
    }
  };

  // Handle additional image file upload
  const handleAdditionalImageFile = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size must be less than 10MB');
        return;
      }
      setAdditionalImageFiles((prev) => {
        const newFiles = [...prev];
        // Ensure array is long enough
        while (newFiles.length <= index) {
          newFiles.push(null);
        }
        newFiles[index] = file;
        return newFiles;
      });
      // Clear URL if file is selected
      handleImageUrlChange(index, '');
    }
  };

  // Handle variant image file upload
  const handleVariantImageFile = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size must be less than 10MB');
        return;
      }
      setVariantImageFiles((prev) => ({ ...prev, [index]: file }));
      // Clear URL if file is selected
      handleVariantChange(index, 'image', '');
    }
  };

  // Get image preview URL (for file or URL)
  const getImagePreview = (file: File | null, url: string): string | null => {
    if (file) {
      return URL.createObjectURL(file);
    }
    if (url && isValidImageUrl(url)) {
      return url;
    }
    return null;
  };

  // Generate SKU from product name and variant attributes
  const generateSKU = (variantIndex: number): string => {
    const variant = variants[variantIndex];
    if (!variant) return '';

    const baseName = formData.name
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .substring(0, 8);

    const attrValues = Object.values(variant.attributes)
      .map(val => val.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 3))
      .join('-');

    return `${baseName}-${attrValues || 'VAR'}-${variantIndex + 1}`.substring(0, 50);
  };

  // Add new variant
  const handleAddVariant = () => {
    const newVariant = {
      name: '',
      sku: '',
      price: formData.price || 0,
      stock: 0,
      attributes: { Color: '', Size: '' },
      image: '',
      isActive: true,
    };
    setVariants([...variants, newVariant]);
  };

  // Remove variant
  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  // Update variant field
  const handleVariantChange = (index: number, field: string, value: any) => {
    const updated = [...variants];
    updated[index] = { ...updated[index], [field]: value };
    setVariants(updated);
  };

  // Update variant attribute
  const handleVariantAttributeChange = (index: number, key: string, value: string) => {
    const updated = [...variants];
    updated[index] = {
      ...updated[index],
      attributes: { ...updated[index].attributes, [key]: value },
    };
    // Auto-update variant name if attributes change
    const attrString = Object.entries(updated[index].attributes)
      .filter(([_k, v]) => v.trim())
      .map(([k, v]) => `${k}: ${v}`)
      .join(', ');
    if (attrString) {
      updated[index].name = `${formData.name} - ${attrString}`;
    }
    setVariants(updated);
  };

  // Add custom attribute to variant
  const handleAddAttribute = (index: number) => {
    const key = prompt('Enter attribute name (e.g., Material, Style):');
    if (key && key.trim()) {
      handleVariantAttributeChange(index, key.trim(), '');
    }
  };

  // Remove attribute from variant
  const handleRemoveAttribute = (index: number, key: string) => {
    const updated = [...variants];
    const newAttributes = { ...updated[index].attributes };
    delete newAttributes[key];
    updated[index] = { ...updated[index], attributes: newAttributes };
    setVariants(updated);
  };

  // Auto-generate SKU for variant
  const handleGenerateSKU = (index: number) => {
    const sku = generateSKU(index);
    handleVariantChange(index, 'sku', sku);
  };

  // Validate variants
  const validateVariants = (): boolean => {
    if (!hasVariants || variants.length === 0) return true;

    let isValid = true;
    const newVariantErrors: FormErrors[] = [];

    variants.forEach((variant, index) => {
      const variantErrors: FormErrors = {};

      if (!variant.name.trim()) {
        variantErrors.name = 'Variant name is required';
        isValid = false;
      }

      if (!variant.sku.trim()) {
        variantErrors.sku = 'SKU is required';
        isValid = false;
      } else if (!/^[A-Z0-9-_]+$/.test(variant.sku)) {
        variantErrors.sku = 'SKU can only contain uppercase letters, numbers, hyphens, and underscores';
        isValid = false;
      }

      if (variant.price < 0) {
        variantErrors.price = 'Price must be positive';
        isValid = false;
      }

      if (variant.stock < 0) {
        variantErrors.stock = 'Stock cannot be negative';
        isValid = false;
      }

      // Check for duplicate SKUs
      const duplicateIndex = variants.findIndex((v, i) => i !== index && v.sku === variant.sku);
      if (duplicateIndex !== -1) {
        variantErrors.sku = 'SKU must be unique';
        isValid = false;
      }

      newVariantErrors.push(variantErrors);
    });

    // Update variants with errors
    setVariants(variants.map((v, i) => ({ ...v, errors: newVariantErrors[i] })));

    return isValid;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!validateForm()) {
      setError('Please fix the errors in the form');
      return;
    }

    // Validate variants if enabled
    if (hasVariants && !validateVariants()) {
      setError('Please fix the errors in the variants');
      return;
    }

    setLoading(true);

    try {
      // Create FormData for file uploads
      const formDataToSend = new FormData();

      // Add text fields
      formDataToSend.append('name', formData.name.trim());
      formDataToSend.append('brand', formData.brand.trim());
      formDataToSend.append('description', formData.description.trim());
      formDataToSend.append('mainCategory', formData.mainCategory);
      if (formData.subCategory) {
        formDataToSend.append('subCategory', formData.subCategory);
      }
      if (formData.childCategory) {
        formDataToSend.append('childCategory', formData.childCategory);
      }
      formDataToSend.append('stock', (formData.stock || 0).toString());
      formDataToSend.append('isActive', (formData.isActive ?? true).toString());
      formDataToSend.append('featured', (formData.featured ?? false).toString());

      // Calculate pricing with discount logic
      const basePrice = formData.price;
      const discount = formData.discountPercentage || 0;
      const finalPrice = discount > 0 ? basePrice * (1 - discount / 100) : basePrice;

      formDataToSend.append('price', finalPrice.toString()); // Final discounted price
      formDataToSend.append('originalPrice', basePrice.toString()); // Base price
      formDataToSend.append('discountPercentage', discount.toString());

      // Add tag categories
      if (formData.tagCategories && formData.tagCategories.length > 0) {
        formDataToSend.append('tagCategories', JSON.stringify(formData.tagCategories));
      }

      // Add main image file or URL
      if (mainImageFile) {
        formDataToSend.append('image', mainImageFile);
      } else if (formData.image.trim()) {
        formDataToSend.append('image', formData.image.trim());
      }

      // Add additional image files
      additionalImageFiles.forEach((file) => {
        if (file) {
          formDataToSend.append('images', file);
        }
      });

      // Add URL images (only if no file was uploaded for that index)
      if (formData.images && formData.images.length > 0) {
        const urlImages = formData.images
          .map((url, index) => ({ url: url.trim(), index }))
          .filter(({ url, index }) => url && !additionalImageFiles[index])
          .map(({ url }) => url);

        if (urlImages.length > 0) {
          formDataToSend.append('images', JSON.stringify(urlImages));
        }
      }

      // Create or update product
      let product;
      if (isEditMode && id) {
        // Calculate final values for update
        const updateBasePrice = formData.price;
        const updateDiscount = formData.discountPercentage || 0;
        const updateFinalPrice = updateDiscount > 0 ? updateBasePrice * (1 - updateDiscount / 100) : updateBasePrice;

        // For updates, we need to handle images carefully
        if (mainImageFile || additionalImageFiles.length > 0) {
          // Use FormData for file uploads
          const productFormData = new FormData();

          // Append text fields
          Object.entries(formData).forEach(([key, value]) => {
            if (key === 'tagCategories') {
              if (Array.isArray(value) && value.length > 0) {
                productFormData.append(key, JSON.stringify(value));
              }
            } else if (key === 'images') {
              // Keep existing image URLs
              if (Array.isArray(value) && value.length > 0) {
                productFormData.append(key, JSON.stringify(value));
              }
            } else if (key !== 'image' && key !== 'price' && key !== 'originalPrice' && key !== 'discountPercentage') {
              // Handle price fields separately
              productFormData.append(key, String(value));
            }
          });

          // Append calculated price fields
          productFormData.append('price', updateFinalPrice.toString());
          productFormData.append('originalPrice', updateBasePrice.toString());
          if (updateDiscount > 0) {
            productFormData.append('discountPercentage', updateDiscount.toString());
          } else {
            productFormData.append('discountPercentage', '0');
          }

          // Append files
          if (mainImageFile) {
            productFormData.append('image', mainImageFile);
          } else if (formData.image) {
            productFormData.append('image', formData.image);
          }

          if (additionalImageFiles.length > 0) {
            additionalImageFiles.forEach((file) => {
              if (file) productFormData.append('images', file);
            });
          }

          const token = localStorage.getItem('accessToken');
          const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

          const response = await fetch(`${API_BASE_URL}/products/${id}`, {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
            body: productFormData,
          });

          const data = await response.json();

          if (!data.success) {
            throw new Error(data.message);
          }
          product = data.product;
        } else {
          // JSON update
          const updatePayload = {
            ...formData,
            price: updateFinalPrice,
            originalPrice: updateBasePrice,
            discountPercentage: updateDiscount
          };
          product = await updateProduct(id, updatePayload);
        }
      } else {
        product = await createProductWithFiles(formDataToSend);
      }

      // Create variants if any
      if (hasVariants && variants.length > 0) {
        const productId = product._id;

        for (const variant of variants) {
          if (!variant.name || !variant.sku) continue;

          const variantFormData = new FormData();
          variantFormData.append('product', productId);
          variantFormData.append('name', variant.name);
          variantFormData.append('sku', variant.sku);
          variantFormData.append('stock', variant.stock.toString());
          variantFormData.append('isActive', String(variant.isActive));

          const variantBasePrice = variant.price;
          const productDiscount = Number(formData.discountPercentage) || 0;
          const variantDiscount = (variant.discountPercentage !== undefined && variant.discountPercentage !== null)
            ? variant.discountPercentage
            : productDiscount;

          const variantFinalPrice = variantDiscount > 0
            ? variantBasePrice * (1 - variantDiscount / 100)
            : variantBasePrice;

          variantFormData.append('price', variantFinalPrice.toString());
          variantFormData.append('originalPrice', variantBasePrice.toString());
          variantFormData.append('discountPercentage', variantDiscount.toString());

          if (variant.attributes) {
            variantFormData.append('attributes', JSON.stringify(variant.attributes));
          }

          const variantFile = variantImageFiles[variants.indexOf(variant)];
          if (variantFile) {
            variantFormData.append('image', variantFile);
          } else if (variant.image) {
            if (isEditMode) {
              variantFormData.append('image', variant.image);
            }
          }

          if (variant._id) {
            await updateVariantWithFiles(variant._id, variantFormData);
          } else {
            await createVariantWithFiles(variantFormData);
          }
        }
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/admin/products');
      }, 2000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create product';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Safe form data for components
  const safeFormData = {
    ...formData,
    subCategory: formData.subCategory || '',
    childCategory: formData.childCategory || '',
    tagCategories: formData.tagCategories || [],
    images: formData.images || [],
    stock: formData.stock || 0,
    isActive: formData.isActive ?? true,
    featured: formData.featured ?? false,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{isEditMode ? 'Edit Product' : 'Add New Product'}</h1>
          <p className="text-slate-600 mt-1">Fill in the details to {isEditMode ? 'update' : 'create'} a product</p>
        </div>
        <button
          onClick={() => navigate('/admin/products')}
          className="flex items-center gap-2 px-4 py-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
        >
          <FiX className="text-lg" />
          <span>Cancel</span>
        </button>
      </div>

      {/* Success Message */}
      {success && (
        <div className="rounded-lg bg-green-50 border border-green-200 p-4">
          <div className="flex items-center gap-3">
            <FiCheckCircle className="text-green-600 text-xl" />
            <div>
              <h3 className="text-green-900 font-semibold">Product {isEditMode ? 'updated' : 'created'} successfully!</h3>
              <p className="text-green-700 text-sm mt-1">Redirecting to products list...</p>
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
      <form onSubmit={handleSubmit} className="space-y-6">
        <ProductBasicInfo
          formData={safeFormData}
          handleChange={handleChange}
          errors={errors}
        />

        <ProductPricing
          formData={safeFormData}
          handleChange={handleChange}
          errors={errors}
        />

        <ProductCategories
          formData={safeFormData}
          mainCategories={mainCategories}
          subCategories={subCategories}
          childCategories={childCategories}
          tagCategories={tagCategories}
          handleChange={handleChange}
          handleTagToggle={handleTagToggle}
          errors={errors}
        />

        <ProductMedia
          formData={safeFormData}
          mainImageFile={mainImageFile}
          additionalImageFiles={additionalImageFiles}
          handleMainImageFile={handleMainImageFile}
          handleAdditionalImageFile={handleAdditionalImageFile}
          handleAddImage={handleAddImage}
          handleRemoveImage={handleRemoveImage}
          handleImageUrlChange={handleImageUrlChange}
          handleMainImageUrlChange={handleChange}
          getImagePreview={getImagePreview}
          errors={errors}
        />

        <ProductVariants
          hasVariants={hasVariants}
          setHasVariants={setHasVariants}
          variants={variants}
          handleAddVariant={handleAddVariant}
          handleRemoveVariant={handleRemoveVariant}
          handleVariantChange={handleVariantChange}
          handleVariantAttributeChange={handleVariantAttributeChange}
          handleAddAttribute={handleAddAttribute}
          handleRemoveAttribute={handleRemoveAttribute}
          handleGenerateSKU={handleGenerateSKU}
          handleVariantImageFile={handleVariantImageFile}
          variantImageFiles={variantImageFiles}
          setVariants={setVariants}
          errors={typeof errors.variants === 'string' ? errors.variants : undefined}
        />

        <ProductInventory
          formData={safeFormData}
          handleChange={handleChange}
          errors={errors}
        />

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="px-6 py-2.5 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{isEditMode ? 'Updating...' : 'Creating...'}</span>
              </>
            ) : (
              <>
                <FiSave className="text-lg" />
                <span>{isEditMode ? 'Update Product' : 'Create Product'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
