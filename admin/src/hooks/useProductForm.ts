import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import type { CreateProductData, ProductVariant, ProductSpecifications, SeoMetadata } from '../types/product';
import type { Category } from '../services/categoryApi';
import type { TagCategory } from '../services/tagCategoryApi';
import {
    getMainCategories,
    getSubCategories,
    getChildCategories,
} from '../services/categoryApi';
import { getActiveTagCategories } from '../services/tagCategoryApi';
import {
    createProductWithFiles,
    createVariantWithFiles,
    updateVariantWithFiles,
    deleteVariant,
    getProduct,
    updateProduct,
    getProductVariants,
    updateProductWithFiles,
} from '../services/productApi';
import { isValidImageUrl, validateImageFile, getImagePreview } from '../utils/imageValidation';
import { calculatePriceFields } from '../utils/priceCalculation';

const DRAFT_STORAGE_KEY = 'product_draft';
const AUTO_SAVE_DELAY = 2000; // 2 seconds debounce

interface FormErrors {
    [key: string]: string;
}

export function useProductForm() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [quickMode, setQuickMode] = useState(false);

    const [formData, setFormData] = useState<CreateProductData>({
        name: '', brand: '', description: '', price: 0, costPrice: 0,
        mainCategory: '', subCategory: '', childCategory: '', tagCategories: [],
        stock: 0, originalPrice: undefined, discountPercentage: undefined,
        image: '', images: [], isActive: true, featured: false,
        seo: { metaTitle: '', metaDescription: '', metaKeywords: [] },
        specifications: { additionalInfo: {}, keyFeatures: [] }
    });

    const [mainImageFile, setMainImageFile] = useState<File | null>(null);
    const [additionalImageFiles, setAdditionalImageFiles] = useState<(File | null)[]>([]);
    const [variantImageFiles, setVariantImageFiles] = useState<{ [key: number]: File | null }>({});
    const [variantAdditionalImageFiles, setVariantAdditionalImageFiles] = useState<{ [variantIndex: number]: (File | null)[] }>({});

    const [mainCategories, setMainCategories] = useState<Category[]>([]);
    const [subCategories, setSubCategories] = useState<Category[]>([]);
    const [childCategories, setChildCategories] = useState<Category[]>([]);
    const [tagCategories, setTagCategories] = useState<TagCategory[]>([]);
    const [errors, setErrors] = useState<FormErrors>({});

    const [hasVariants, setHasVariants] = useState(false);
    const [productType, setProductType] = useState<'simple' | 'variant'>('simple');
    const [variants, setVariants] = useState<ProductVariant[]>([]);
    const [deletedVariantIds, setDeletedVariantIds] = useState<string[]>([]);
    const [hasDraft, setHasDraft] = useState(false);
    const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Load draft from localStorage on mount (for new products only)
    useEffect(() => {
        if (!id) {
            const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
            if (savedDraft) {
                try {
                    const draft = JSON.parse(savedDraft);
                    if (draft.formData && draft.timestamp) {
                        const age = Date.now() - draft.timestamp;
                        // Only restore drafts less than 24 hours old
                        if (age < 24 * 60 * 60 * 1000) {
                            setHasDraft(true);
                        }
                    }
                } catch (e) {
                    console.error('Failed to parse draft:', e);
                }
            }
        }
    }, [id]);

    // Auto-save draft with debounce (for new products only)
    useEffect(() => {
        if (id || !formData.name) return; // Don't save drafts in edit mode or if no name

        if (autoSaveTimerRef.current) {
            clearTimeout(autoSaveTimerRef.current);
        }

        autoSaveTimerRef.current = setTimeout(() => {
            const draft = {
                formData,
                variants,
                productType,
                timestamp: Date.now(),
            };
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
        }, AUTO_SAVE_DELAY);

        return () => {
            if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current);
            }
        };
    }, [formData, variants, productType, id]);

    // Restore draft function
    const restoreDraft = useCallback(() => {
        const savedDraft = localStorage.getItem(DRAFT_STORAGE_KEY);
        if (savedDraft) {
            try {
                const draft = JSON.parse(savedDraft);
                if (draft.formData) {
                    setFormData(draft.formData);
                }
                if (draft.variants && draft.variants.length > 0) {
                    setVariants(draft.variants);
                    setHasVariants(true);
                    setProductType('variant');
                }
                if (draft.productType) {
                    setProductType(draft.productType);
                    setHasVariants(draft.productType === 'variant');
                }
                setHasDraft(false);
            } catch (e) {
                console.error('Failed to restore draft:', e);
            }
        }
    }, []);

    // Dismiss draft function
    const dismissDraft = useCallback(() => {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
        setHasDraft(false);
    }, []);

    // Clear draft on successful save
    const clearDraft = useCallback(() => {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
    }, []);

    // Inline validation for single field
    const validateField = useCallback((fieldName: string, value: any): string | null => {
        switch (fieldName) {
            case 'name':
                if (!value?.trim()) return 'Product name is required';
                if (value.trim().length > 200) return 'Name cannot exceed 200 characters';
                break;
            case 'brand':
                if (!value?.trim()) return 'Brand is required';
                if (value.trim().length > 100) return 'Brand cannot exceed 100 characters';
                break;
            case 'description':
                if (!quickMode && !value?.trim()) return 'Description is required';
                if (value && value.trim().length > 5000) return 'Description too long';
                break;
            case 'price':
                if (productType === 'simple' && value < 0) return 'Price must be positive';
                break;
            case 'mainCategory':
                if (!value) return 'Main category is required';
                break;
        }
        return null;
    }, [quickMode, productType]);

    // Handle blur for inline validation
    const handleFieldBlur = useCallback((fieldName: string) => {
        const value = (formData as any)[fieldName];
        const error = validateField(fieldName, value);
        setErrors(prev => {
            const newErrors = { ...prev };
            if (error) {
                newErrors[fieldName] = error;
            } else {
                delete newErrors[fieldName];
            }
            return newErrors;
        });
    }, [formData, validateField]);
    useEffect(() => {
        async function loadData() {
            try {
                const [mainCats, tagCats] = await Promise.all([getMainCategories(), getActiveTagCategories()]);
                setMainCategories(mainCats);
                setTagCategories(tagCats);
                if (id) {
                    setLoading(true);
                    const product = await getProduct(id);
                    setFormData({
                        name: product.name, brand: product.brand, description: product.description,
                        price: product.price, costPrice: product.costPrice || 0, originalPrice: product.originalPrice || 0,
                        mainCategory: typeof product.mainCategory === 'object' && product.mainCategory !== null ? product.mainCategory._id : product.mainCategory || '',
                        subCategory: typeof product.subCategory === 'object' && product.subCategory !== null ? product.subCategory._id : product.subCategory || '',
                        childCategory: typeof product.childCategory === 'object' && product.childCategory !== null ? product.childCategory._id : product.childCategory || '',
                        tagCategories: Array.isArray(product.tagCategories) ? product.tagCategories.map((t: any) => typeof t === 'object' && t !== null ? t._id : t) : [],
                        stock: product.stock, discountPercentage: product.discountPercentage,
                        image: product.image || '', images: product.images || [],
                        isActive: product.isActive, featured: product.featured,
                        rating: product.rating, reviews: product.reviews,
                        seo: product.seo || { metaTitle: '', metaDescription: '', metaKeywords: [] },
                        specifications: product.specifications || { additionalInfo: {}, keyFeatures: [] }
                    });
                    try {
                        const variantsData = await getProductVariants(id);
                        if (variantsData.length > 0) {
                            setHasVariants(true); setProductType('variant');
                            setVariants(variantsData.map(v => ({ ...v, specifications: v.specifications || {}, errors: {} })));
                        }
                    } catch (err) { console.error('Failed to load variants:', err); }
                    setLoading(false);
                }
            } catch (err) { console.error('Failed to load data:', err); setError('Failed to load form data.'); setLoading(false); }
        }
        loadData();
    }, [id]);

    useEffect(() => {
        async function loadSubCategories() {
            if (formData.mainCategory) {
                try {
                    const subs = await getSubCategories(formData.mainCategory);
                    setSubCategories(subs);
                    if (formData.subCategory && !subs.find(s => s._id === formData.subCategory)) setFormData(prev => ({ ...prev, subCategory: '', childCategory: '' }));
                } catch (err) { console.error('Failed to load sub categories:', err); }
            } else { setSubCategories([]); setFormData(prev => ({ ...prev, subCategory: '', childCategory: '' })); }
        }
        loadSubCategories();
    }, [formData.mainCategory]);

    useEffect(() => {
        async function loadChildCategories() {
            if (formData.subCategory) {
                try {
                    const children = await getChildCategories(formData.subCategory);
                    setChildCategories(children);
                    if (formData.childCategory && !children.find(c => c._id === formData.childCategory)) setFormData(prev => ({ ...prev, childCategory: '' }));
                } catch (err) { console.error('Failed to load child categories:', err); }
            } else { setChildCategories([]); setFormData(prev => ({ ...prev, childCategory: '' })); }
        }
        loadChildCategories();
    }, [formData.subCategory]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | any) => {
        const { name, value, type } = e.target;
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : type === 'number' ? parseFloat(value) || 0 : value }));
        if (errors[name]) setErrors(prev => { const newErrors = { ...prev }; delete newErrors[name]; return newErrors; });
    }, [errors]);

    const handleProductTypeChange = useCallback((type: 'simple' | 'variant') => {
        setProductType(type); setHasVariants(type === 'variant');
        // No default variant created - user adds variants manually
    }, []);

    const handlePriceCalculation = useCallback((field: 'price' | 'originalPrice' | 'discountPercentage' | 'costPrice', value: number) => {
        const updated = calculatePriceFields({ price: formData.price, originalPrice: formData.originalPrice || 0, discountPercentage: formData.discountPercentage || 0, costPrice: formData.costPrice || 0 }, field, value);
        setFormData(prev => ({ ...prev, ...updated }));
    }, [formData.price, formData.originalPrice, formData.discountPercentage, formData.costPrice]);

    const handleTagToggle = useCallback((tagId: string) => {
        setFormData(prev => {
            const currentTags = prev.tagCategories || [];
            const newTags = currentTags.includes(tagId) ? currentTags.filter(id => id !== tagId) : [...currentTags, tagId];
            if (newTags.length > 20) { setError('Cannot select more than 20 tag categories'); return prev; }
            return { ...prev, tagCategories: newTags };
        });
    }, []);

    const handleSeoChange = useCallback((field: keyof SeoMetadata, value: string | string[]) => { setFormData(prev => ({ ...prev, seo: { ...prev.seo, [field]: value } })); }, []);
    const handleSpecificationsChange = useCallback((specs: ProductSpecifications) => { setFormData(prev => ({ ...prev, specifications: specs })); }, []);

    const handleMainImageFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) { const errorMsg = validateImageFile(file); if (errorMsg) { setError(errorMsg); return; } setMainImageFile(file); setFormData(prev => ({ ...prev, image: '' })); }
    }, []);

    const handleAdditionalImageFile = useCallback((index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const errorMsg = validateImageFile(file); if (errorMsg) { setError(errorMsg); return; }
            setAdditionalImageFiles(prev => { const newFiles = [...prev]; while (newFiles.length <= index) newFiles.push(null); newFiles[index] = file; return newFiles; });
            setFormData(prev => { const newImages = [...(prev.images || [])]; newImages[index] = ''; return { ...prev, images: newImages }; });
        }
    }, []);

    // Handle multiple file selection for gallery images
    const handleMultipleAdditionalImageFiles = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const currentImageCount = formData.images?.length || 0;
        const maxAllowed = 10 - currentImageCount;

        if (files.length > maxAllowed) {
            setError(`Can only add ${maxAllowed} more images (max 10 total)`);
            return;
        }

        const validFiles: File[] = [];
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const errorMsg = validateImageFile(file);
            if (errorMsg) {
                setError(`${file.name}: ${errorMsg}`);
                return;
            }
            validFiles.push(file);
        }

        // Add empty slots for URLs and files
        setFormData(prev => ({
            ...prev,
            images: [...(prev.images || []), ...validFiles.map(() => '')]
        }));
        setAdditionalImageFiles(prev => [...prev, ...validFiles]);
    }, [formData.images?.length]);

    const handleAddImage = useCallback(() => { if ((formData.images?.length || 0) >= 10) { setError('Cannot add more than 10 images'); return; } setFormData(prev => ({ ...prev, images: [...(prev.images || []), ''] })); setAdditionalImageFiles(prev => [...prev, null]); }, [formData.images?.length]);
    const handleRemoveImage = useCallback((index: number) => { setFormData(prev => ({ ...prev, images: prev.images?.filter((_, i) => i !== index) || [] })); setAdditionalImageFiles(prev => prev.filter((_, i) => i !== index)); }, []);
    const handleImageUrlChange = useCallback((index: number, url: string) => { setFormData(prev => { const newImages = [...(prev.images || [])]; newImages[index] = url; return { ...prev, images: newImages }; }); setAdditionalImageFiles(prev => { const newFiles = [...prev]; newFiles[index] = null; return newFiles; }); }, []);
    const handleMoveImage = useCallback((fromIndex: number, toIndex: number) => { if (toIndex < 0 || toIndex >= (formData.images?.length || 0)) return; setFormData(prev => { const newImages = [...(prev.images || [])]; const [movedImage] = newImages.splice(fromIndex, 1); newImages.splice(toIndex, 0, movedImage); return { ...prev, images: newImages }; }); setAdditionalImageFiles(prev => { const newFiles = [...prev]; const [movedFile] = newFiles.splice(fromIndex, 1); newFiles.splice(toIndex, 0, movedFile); return newFiles; }); }, [formData.images?.length]);

    const generateSKU = useCallback((variantIndex: number): string => { const variant = variants[variantIndex]; if (!variant) return ''; const baseName = formData.name.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 8); const attrValues = Object.values(variant.specifications || {}).map(val => val.toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 3)).join('-'); return `${baseName}-${attrValues || 'VAR'}-${variantIndex + 1}`.substring(0, 50); }, [variants, formData.name]);
    const handleAddVariant = useCallback(() => { const newVariant: ProductVariant = { name: '', sku: '', price: formData.price || 0, originalPrice: formData.originalPrice || 0, costPrice: formData.costPrice || 0, discountPercentage: formData.discountPercentage || 0, stock: 0, specifications: { Color: '', Size: '' }, image: '', images: [], tag: 'None' as const, isActive: true }; setVariants(prev => [...prev, newVariant]); }, [formData.price, formData.originalPrice, formData.costPrice, formData.discountPercentage]);
    const handleRemoveVariant = useCallback((index: number) => {
        setVariants(prev => {
            const variantToRemove = prev[index];
            if (variantToRemove && variantToRemove._id) {
                setDeletedVariantIds(current => [...current, variantToRemove._id!]);
            }
            return prev.filter((_, i) => i !== index);
        });
    }, []);
    const handleVariantChange = useCallback((index: number, field: string | Record<string, any>, value?: any) => { setVariants(prev => { const updated = [...prev]; if (typeof field === 'string') { updated[index] = { ...updated[index], [field]: value }; } else { updated[index] = { ...updated[index], ...field }; } return updated; }); }, []);
    const handleVariantSpecificationChange = useCallback((index: number, key: string, value: string) => { setVariants(prev => { const updated = [...prev]; updated[index] = { ...updated[index], specifications: { ...updated[index].specifications, [key]: value } }; const specString = Object.entries(updated[index].specifications || {}).filter(([, v]) => v.trim()).map(([k, v]) => `${k}: ${v}`).join(', '); if (specString) { updated[index].name = `${formData.name} - ${specString}`; } return updated; }); }, [formData.name]);
    const handleVariantSpecificationKeyChange = useCallback((index: number, oldKey: string, newKey: string) => { if (!newKey.trim() || oldKey === newKey) return; setVariants(prev => { const updated = [...prev]; const specs = { ...updated[index].specifications }; const value = specs[oldKey]; delete specs[oldKey]; specs[newKey] = value; updated[index] = { ...updated[index], specifications: specs }; return updated; }); }, []);
    const handleAddSpecification = useCallback((index: number) => { const key = prompt('Enter specification name (e.g., Material, Style):'); if (key && key.trim()) { handleVariantSpecificationChange(index, key.trim(), ''); } }, [handleVariantSpecificationChange]);
    const handleRemoveSpecification = useCallback((index: number, key: string) => { setVariants(prev => { const updated = [...prev]; const newSpecs = { ...updated[index].specifications }; delete newSpecs[key]; updated[index] = { ...updated[index], specifications: newSpecs }; return updated; }); }, []);
    const handleGenerateSKU = useCallback((index: number) => { const sku = generateSKU(index); handleVariantChange(index, 'sku', sku); }, [generateSKU, handleVariantChange]);
    const handleVariantImageFile = useCallback((index: number, e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const errorMsg = validateImageFile(file); if (errorMsg) { setError(errorMsg); return; } setVariantImageFiles(prev => ({ ...prev, [index]: file })); handleVariantChange(index, 'image', ''); } }, [handleVariantChange]);
    const handleAddVariantImage = useCallback((variantIndex: number) => { const currentImages = variants[variantIndex].images || []; if (currentImages.length >= 10) { setError('Cannot add more than 10 images per variant'); return; } handleVariantChange(variantIndex, 'images', [...currentImages, '']); setVariantAdditionalImageFiles(prev => ({ ...prev, [variantIndex]: [...(prev[variantIndex] || []), null] })); }, [variants, handleVariantChange]);
    const handleRemoveVariantImage = useCallback((variantIndex: number, imageIndex: number) => { const currentImages = variants[variantIndex].images || []; handleVariantChange(variantIndex, 'images', currentImages.filter((_, i) => i !== imageIndex)); setVariantAdditionalImageFiles(prev => ({ ...prev, [variantIndex]: (prev[variantIndex] || []).filter((_, i) => i !== imageIndex) })); }, [variants, handleVariantChange]);
    const handleVariantImageUrlChange = useCallback((variantIndex: number, imageIndex: number, url: string) => { const currentImages = [...(variants[variantIndex].images || [])]; currentImages[imageIndex] = url; handleVariantChange(variantIndex, 'images', currentImages); if (url) { setVariantAdditionalImageFiles(prev => { const variantFiles = [...(prev[variantIndex] || [])]; variantFiles[imageIndex] = null; return { ...prev, [variantIndex]: variantFiles }; }); } }, [variants, handleVariantChange]);
    const handleVariantAdditionalImageFile = useCallback((variantIndex: number, imageIndex: number, e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if (file) { const errorMsg = validateImageFile(file); if (errorMsg) { setError(errorMsg); return; } setVariantAdditionalImageFiles(prev => { const variantFiles = [...(prev[variantIndex] || [])]; while (variantFiles.length <= imageIndex) variantFiles.push(null); variantFiles[imageIndex] = file; return { ...prev, [variantIndex]: variantFiles }; }); const currentImages = [...(variants[variantIndex].images || [])]; currentImages[imageIndex] = ''; handleVariantChange(variantIndex, 'images', currentImages); } }, [variants, handleVariantChange]);

    const validateForm = useCallback((): boolean => {
        const newErrors: FormErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Product name is required';
        else if (formData.name.trim().length > 200) newErrors.name = 'Product name cannot exceed 200 characters';
        if (!formData.brand.trim()) newErrors.brand = 'Brand is required';
        else if (formData.brand.trim().length > 100) newErrors.brand = 'Brand name cannot exceed 100 characters';
        if (!quickMode) {
            if (!formData.description.trim()) newErrors.description = 'Description is required';
            else if (formData.description.trim().length < 10) newErrors.description = 'Description must be at least 10 characters';
            else if (formData.description.trim().length > 5000) newErrors.description = 'Description cannot exceed 5000 characters';
        }
        if (productType === 'simple') {
            if (formData.price < 0) newErrors.price = 'Price must be positive';
            else if (formData.price > 1000000) newErrors.price = 'Price cannot exceed ₹1,000,000';
            const stockValue = formData.stock ?? 0;
            if (stockValue < 0) newErrors.stock = 'Stock cannot be negative';
            else if (stockValue > 1000000) newErrors.stock = 'Stock cannot exceed 1,000,000';
        }
        if (!mainImageFile && formData.image?.trim() && !isValidImageUrl(formData.image)) newErrors.image = 'Please enter a valid image URL';
        if (!quickMode && formData.images && formData.images.length > 0) { formData.images.forEach((img, index) => { if (img && !isValidImageUrl(img)) newErrors[`images.${index}`] = 'Please enter a valid image URL'; }); }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData, mainImageFile, productType, quickMode]);

    const validateVariants = useCallback((): boolean => {
        if (!hasVariants || variants.length === 0) return true;
        let isValid = true;
        const newVariantErrors: FormErrors[] = [];
        variants.forEach((variant, index) => {
            const variantErrors: FormErrors = {};
            if (!variant.name.trim()) { variantErrors.name = 'Variant name is required'; isValid = false; }
            if (!variant.sku.trim()) { variantErrors.sku = 'SKU is required'; isValid = false; } else if (!/^[A-Z0-9-_]+$/.test(variant.sku)) { variantErrors.sku = 'SKU format invalid'; isValid = false; }
            if (variant.price < 0) { variantErrors.price = 'Price must be positive'; isValid = false; }
            if (variant.stock < 0) { variantErrors.stock = 'Stock cannot be negative'; isValid = false; }
            const duplicateIndex = variants.findIndex((v, i) => i !== index && v.sku === variant.sku);
            if (duplicateIndex !== -1) { variantErrors.sku = 'SKU must be unique'; isValid = false; }
            newVariantErrors.push(variantErrors);
        });
        setVariants(variants.map((v, i) => ({ ...v, errors: newVariantErrors[i] })));
        return isValid;
    }, [hasVariants, variants]);

    const buildProductFormData = useCallback((data: CreateProductData, mainFile: File | null, additionalFiles: (File | null)[]): FormData => {
        const fd = new FormData();
        fd.append('name', data.name.trim()); fd.append('brand', data.brand.trim()); fd.append('description', data.description.trim() || 'No description provided');
        fd.append('mainCategory', typeof data.mainCategory === 'string' ? data.mainCategory : (data.mainCategory as any)._id);
        if (data.subCategory) fd.append('subCategory', typeof data.subCategory === 'string' ? data.subCategory : (data.subCategory as any)._id);
        if (data.childCategory) fd.append('childCategory', typeof data.childCategory === 'string' ? data.childCategory : (data.childCategory as any)._id);
        fd.append('stock', (data.stock || 0).toString()); fd.append('isActive', (data.isActive ?? true).toString()); fd.append('featured', (data.featured ?? false).toString());
        fd.append('price', data.price.toString()); fd.append('originalPrice', (data.originalPrice || 0).toString()); fd.append('costPrice', (data.costPrice || 0).toString()); fd.append('discountPercentage', (data.discountPercentage || 0).toString());
        if (data.tagCategories && data.tagCategories.length > 0) fd.append('tagCategories', JSON.stringify(data.tagCategories.map((t: any) => typeof t === 'object' && t !== null ? t._id : t)));
        if (data.seo) fd.append('seo', JSON.stringify(data.seo));
        if (mainFile) fd.append('image', mainFile); else if (data.image?.trim()) fd.append('image', data.image.trim());
        additionalFiles.forEach(file => { if (file) fd.append('images', file); });
        if (data.images && data.images.length > 0) { const urlImages = data.images.map((url, index) => ({ url: typeof url === 'string' ? url.trim() : '', index })).filter(item => item.url && !additionalFiles[item.index]).map(item => item.url); if (urlImages.length > 0) fd.append('images', JSON.stringify(urlImages)); }
        return fd;
    }, []);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault(); setError(null); setSuccess(false);
        if (!validateForm()) { setError('Please fix the errors in the form'); return; }
        if (hasVariants && !validateVariants()) { setError('Please fix the errors in the variants'); return; }
        setLoading(true);
        try {
            let product;
            const hasNewFiles = !!mainImageFile || additionalImageFiles.some(f => f !== null);
            if (isEditMode && id) {
                if (hasNewFiles) { product = await updateProductWithFiles(id, buildProductFormData(formData, mainImageFile, additionalImageFiles)); }
                else { const updatePayload: any = { ...formData }; if (!updatePayload.subCategory) delete updatePayload.subCategory; if (!updatePayload.childCategory) delete updatePayload.childCategory; product = await updateProduct(id, updatePayload); }
            } else { product = await createProductWithFiles(buildProductFormData(formData, mainImageFile, additionalImageFiles)); }
            if (hasVariants && variants.length > 0) {
                const productId = product._id;
                for (const variant of variants) {
                    if (!variant.name || !variant.sku) continue;
                    const variantFormData = new FormData();
                    variantFormData.append('product', productId); variantFormData.append('name', variant.name); variantFormData.append('sku', variant.sku);
                    variantFormData.append('stock', variant.stock.toString()); variantFormData.append('tag', variant.tag || 'None'); variantFormData.append('isActive', String(variant.isActive));
                    variantFormData.append('price', (variant.price || 0).toString()); variantFormData.append('originalPrice', (variant.originalPrice || 0).toString());
                    variantFormData.append('costPrice', (variant.costPrice || 0).toString()); variantFormData.append('discountPercentage', (variant.discountPercentage || 0).toString());
                    if (variant.specifications) variantFormData.append('specifications', JSON.stringify(variant.specifications));
                    const variantFile = variantImageFiles[variants.indexOf(variant)];
                    if (variantFile) variantFormData.append('image', variantFile); else if (variant.image) variantFormData.append('imageUrl', variant.image);
                    if (variant.images && variant.images.length > 0) {
                        const variantIndex = variants.indexOf(variant);
                        const additionalFiles = variantAdditionalImageFiles[variantIndex] || [];
                        const imageUrls: string[] = [];
                        variant.images.forEach((imgUrl, imgIndex) => { const file = additionalFiles[imgIndex]; if (file) variantFormData.append('galleryImages', file); else if (imgUrl) imageUrls.push(imgUrl); });
                        if (imageUrls.length > 0) variantFormData.append('images', JSON.stringify(imageUrls));
                    }
                    if (variant._id) await updateVariantWithFiles(variant._id, variantFormData); else await createVariantWithFiles(variantFormData);
                }
            }

            if (isEditMode && deletedVariantIds.length > 0) {
                for (const variantId of deletedVariantIds) {
                    try {
                        await deleteVariant(variantId);
                    } catch (err) {
                        console.error('Failed to delete variant:', variantId, err);
                    }
                }
            }

            setSuccess(true); setTimeout(() => navigate('/admin/products'), 2000);
        } catch (err) { setError(err instanceof Error ? err.message : 'Failed to create product'); }
        finally { setLoading(false); }
    }, [validateForm, validateVariants, hasVariants, mainImageFile, additionalImageFiles, isEditMode, id, formData, buildProductFormData, variants, variantImageFiles, variantAdditionalImageFiles, navigate, deletedVariantIds]);

    const handleSaveAndAddAnother = useCallback(async () => {
        setError(null); setSuccess(false);
        if (!validateForm()) { setError('Please fix the errors in the form'); return; }
        setLoading(true);
        try {
            await createProductWithFiles(buildProductFormData(formData, mainImageFile, additionalImageFiles));
            setFormData({ name: '', brand: formData.brand, description: '', price: 0, costPrice: 0, mainCategory: formData.mainCategory, subCategory: formData.subCategory, childCategory: formData.childCategory, tagCategories: [], stock: 0, originalPrice: undefined, discountPercentage: undefined, image: '', images: [], isActive: true, featured: false, seo: { metaTitle: '', metaDescription: '', metaKeywords: [] }, specifications: { additionalInfo: {}, keyFeatures: [] } });
            setMainImageFile(null); setAdditionalImageFiles([]); setVariants([]); setHasVariants(false); setProductType('simple'); setDeletedVariantIds([]);
            setSuccess(true); setTimeout(() => setSuccess(false), 2000);
        } catch (err) { setError(err instanceof Error ? err.message : 'Failed to create product'); }
        finally { setLoading(false); }
    }, [validateForm, formData, mainImageFile, additionalImageFiles, buildProductFormData]);

    const safeFormData = { ...formData, subCategory: formData.subCategory || '', childCategory: formData.childCategory || '', tagCategories: formData.tagCategories || [], images: formData.images || [], stock: formData.stock || 0, isActive: formData.isActive ?? true, featured: formData.featured ?? false };

    return {
        isEditMode, loading, error, success, formData, errors, mainImageFile, additionalImageFiles, variantImageFiles, variantAdditionalImageFiles,
        mainCategories, subCategories, childCategories, tagCategories, hasVariants, productType, variants, quickMode, setQuickMode, setError,
        handleChange, handleProductTypeChange, handlePriceCalculation, handleTagToggle, handleSeoChange, handleSpecificationsChange,
        handleMainImageFile, handleAdditionalImageFile, handleMultipleAdditionalImageFiles, handleAddImage, handleRemoveImage, handleImageUrlChange, handleMoveImage,
        setVariants, setHasVariants, handleAddVariant, handleRemoveVariant, handleVariantChange, handleVariantSpecificationChange,
        handleVariantSpecificationKeyChange, handleAddSpecification, handleRemoveSpecification, handleGenerateSKU, handleVariantImageFile,
        handleAddVariantImage, handleRemoveVariantImage, handleVariantImageUrlChange, handleVariantAdditionalImageFile,
        handleSubmit, handleSaveAndAddAnother, validateForm, getImagePreview, safeFormData,
        // Auto-save and inline validation
        hasDraft, restoreDraft, dismissDraft, clearDraft, handleFieldBlur,
    };
}
