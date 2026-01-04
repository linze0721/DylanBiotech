import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Switch, FormControlLabel } from '@mui/material';
import {
    FiSave,
    FiX,
    FiCheckCircle,
    FiAlertCircle,
    FiZap,
    FiPlus,
    FiInfo,
    FiDollarSign,
    FiFolder,
    FiImage,
    FiSearch,
    FiList,
    FiLayers,
    FiBox,
} from 'react-icons/fi';
import { useProductForm } from '../../hooks/useProductForm';

// Import components
import { ProductBasicInfo } from '../../components/product/ProductBasicInfo';
import { ProductPricing } from '../../components/product/ProductPricing';
import { ProductCategories } from '../../components/product/ProductCategories';
import { ProductMedia } from '../../components/product/ProductMedia';
import { ProductVariants } from '../../components/product/ProductVariants';
import { ProductInventory } from '../../components/product/ProductInventory';
import { ProductSEO } from '../../components/product/ProductSEO';
import { ProductSpecifications } from '../../components/product/ProductSpecifications';
import { ClothingSpecs } from '../../components/product/ClothingSpecs';
import AdminPageHeader from '../../components/common/AdminPageHeader';
import CollapsibleSection from '../../components/common/CollapsibleSection';
import FormProgressIndicator from '../../components/common/FormProgressIndicator';

export default function AddProduct() {
    const navigate = useNavigate();
    const {
        isEditMode,
        loading,
        error,
        success,
        formData,
        errors,
        mainImageFile,
        additionalImageFiles,
        variantImageFiles,
        variantAdditionalImageFiles,
        mainCategories,
        subCategories,
        childCategories,
        tagCategories,
        hasVariants,
        productType,
        variants,
        quickMode,
        setQuickMode,
        handleChange,
        handleProductTypeChange,
        handlePriceCalculation,
        handleTagToggle,
        handleSeoChange,
        handleSpecificationsChange,
        handleMainImageFile,
        handleAdditionalImageFile,
        handleMultipleAdditionalImageFiles,
        handleAddImage,
        handleRemoveImage,
        handleImageUrlChange,
        handleMoveImage,
        setVariants,
        setHasVariants,
        handleAddVariant,
        handleRemoveVariant,
        handleVariantChange,
        handleVariantSpecificationChange,
        handleVariantSpecificationKeyChange,
        handleAddSpecification,
        handleRemoveSpecification,
        handleGenerateSKU,
        handleVariantImageFile,
        handleAddVariantImage,
        handleRemoveVariantImage,
        handleVariantImageUrlChange,
        handleVariantAdditionalImageFile,
        handleSubmit,
        handleSaveAndAddAnother,
        getImagePreview,
        safeFormData,
        // Auto-save draft features
        hasDraft,
        restoreDraft,
        dismissDraft,
    } = useProductForm();

    // Keyboard shortcut: Ctrl+S to save
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                // Trigger form submit by creating a synthetic event
                const form = document.querySelector('form');
                if (form) {
                    form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Count errors by section for error badges
    const basicInfoErrors = ['name', 'brand', 'description'].filter(k => errors[k]).length;
    const pricingErrors = ['price', 'originalPrice', 'costPrice'].filter(k => errors[k]).length;
    const categoryErrors = ['mainCategory', 'subCategory', 'childCategory', 'tagCategories'].filter(k => errors[k]).length;
    const mediaErrors = ['image', ...(formData.images?.map((_, i) => `images.${i}`) || [])].filter(k => errors[k]).length;

    return (
        <div className="space-y-6">
            {/* Header */}
            <AdminPageHeader
                title={isEditMode ? 'Edit Product' : 'Add New Product'}
                description={isEditMode ? 'Update product details' : 'Fill in the details to create a product'}
                action={
                    <div className="flex items-center gap-3">
                        {/* Quick Mode Toggle */}
                        {!isEditMode && (
                            <button
                                type="button"
                                onClick={() => setQuickMode(!quickMode)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${quickMode
                                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30'
                                    : 'bg-surface-highlight text-text-secondary hover:text-text-primary'
                                    }`}
                            >
                                <FiZap className={quickMode ? 'animate-pulse' : ''} />
                                <span>{quickMode ? 'Quick Mode ON' : 'Quick Mode'}</span>
                            </button>
                        )}
                        <button
                            onClick={() => navigate('/admin/products')}
                            className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-text-primary hover:bg-surface-highlight rounded-lg transition-colors"
                        >
                            <FiX className="text-lg" />
                            <span>Cancel</span>
                        </button>
                    </div>
                }
            />

            {/* Quick Mode Banner */}
            {quickMode && (
                <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-200 rounded-xl p-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-amber-500 rounded-lg text-white">
                            <FiZap className="text-xl" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-amber-900">Quick Add Mode</h3>
                            <p className="text-sm text-amber-700">
                                Only essential fields shown. Perfect for rapid product listing.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Draft Recovery Banner */}
            {hasDraft && !isEditMode && (
                <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500 rounded-lg text-white">
                                <FiSave className="text-lg" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-blue-900">Draft Found</h3>
                                <p className="text-sm text-blue-700">
                                    You have an unsaved product draft. Would you like to continue where you left off?
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={dismissDraft}
                                className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-100 rounded transition-colors"
                            >
                                Discard
                            </button>
                            <button
                                type="button"
                                onClick={restoreDraft}
                                className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                            >
                                Restore Draft
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div className="rounded-lg bg-green-50 border border-green-200 p-4">
                    <div className="flex items-center gap-3">
                        <FiCheckCircle className="text-green-600 text-xl" />
                        <div>
                            <h3 className="text-green-900 font-semibold">
                                Product {isEditMode ? 'updated' : 'created'} successfully!
                            </h3>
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
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Product Type Toggle - Single unified form with variant toggle */}
                {!quickMode && (
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <FiLayers className="text-primary text-xl" />
                            <div>
                                <span className="font-semibold text-text-primary">Product has Variants</span>
                                <p className="text-sm text-text-secondary">Enable if product has size, color, or other options</p>
                            </div>
                        </div>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={productType === 'variant'}
                                    onChange={(e) => handleProductTypeChange(e.target.checked ? 'variant' : 'simple')}
                                    color="primary"
                                />
                            }
                            label=""
                        />
                    </div>
                )}

                {/* Form Progress Indicator */}
                <FormProgressIndicator
                    formData={{
                        name: formData.name,
                        brand: formData.brand,
                        description: formData.description,
                        price: formData.price,
                        mainCategory: formData.mainCategory,
                        image: formData.image,
                        stock: formData.stock,
                    }}
                    quickMode={quickMode}
                    hasVariants={productType === 'variant'}
                    variantsCount={variants.length}
                    errors={errors}
                />

                {/* Basic Info */}
                <CollapsibleSection
                    id="basic-info"
                    title="Basic Information"
                    icon={<FiInfo size={20} />}
                    hasError={basicInfoErrors > 0}
                    errorCount={basicInfoErrors}
                    persistKey="addProduct"
                    quickMode={quickMode}
                >
                    <ProductBasicInfo
                        formData={safeFormData}
                        handleChange={handleChange}
                        errors={errors}
                        quickMode={quickMode}
                    />
                </CollapsibleSection>

                {/* Pricing - Always shown (for both simple and variant base price) */}
                <CollapsibleSection
                    id="pricing"
                    title="Pricing"
                    icon={<FiDollarSign size={20} />}
                    hasError={pricingErrors > 0}
                    errorCount={pricingErrors}
                    persistKey="addProduct"
                    quickMode={quickMode}
                >
                    <ProductPricing
                        formData={formData}
                        handlePriceCalculation={handlePriceCalculation}
                        errors={errors}
                    />
                </CollapsibleSection>

                {/* Categories */}
                <CollapsibleSection
                    id="categories"
                    title="Categories & Tags"
                    icon={<FiFolder size={20} />}
                    hasError={categoryErrors > 0}
                    errorCount={categoryErrors}
                    persistKey="addProduct"
                    quickMode={quickMode}
                >
                    <ProductCategories
                        formData={safeFormData}
                        mainCategories={mainCategories}
                        subCategories={subCategories}
                        childCategories={childCategories}
                        tagCategories={tagCategories}
                        handleChange={handleChange}
                        handleTagToggle={handleTagToggle}
                        errors={errors}
                        quickMode={quickMode}
                    />
                </CollapsibleSection>

                {/* Media - Hidden for Variant Products (variants have their own images) */}
                {productType === 'simple' && (
                    <CollapsibleSection
                        id="media"
                        title="Media"
                        icon={<FiImage size={20} />}
                        hasError={mediaErrors > 0}
                        errorCount={mediaErrors}
                        persistKey="addProduct"
                        quickMode={quickMode}
                    >
                        <ProductMedia
                            formData={safeFormData}
                            mainImageFile={mainImageFile}
                            additionalImageFiles={additionalImageFiles}
                            handleMainImageFile={handleMainImageFile}
                            handleAdditionalImageFile={handleAdditionalImageFile}
                            handleMultipleAdditionalImageFiles={handleMultipleAdditionalImageFiles}
                            handleAddImage={handleAddImage}
                            handleRemoveImage={handleRemoveImage}
                            handleImageUrlChange={handleImageUrlChange}
                            handleMainImageUrlChange={handleChange}
                            getImagePreview={getImagePreview}
                            errors={errors}
                            handleMoveImage={handleMoveImage}
                            quickMode={quickMode}
                        />
                    </CollapsibleSection>
                )}

                {/* SEO - Hidden in Quick Mode */}
                <CollapsibleSection
                    id="seo"
                    title="SEO"
                    icon={<FiSearch size={20} />}
                    defaultOpen={false}
                    persistKey="addProduct"
                    quickMode={quickMode}
                    hideInQuickMode={true}
                >
                    <ProductSEO
                        seoData={formData.seo || {}}
                        handleChange={handleSeoChange}
                    />
                </CollapsibleSection>

                {/* Specifications - Hidden in Quick Mode */}
                <CollapsibleSection
                    id="specifications"
                    title="Specifications"
                    icon={<FiList size={20} />}
                    defaultOpen={false}
                    persistKey="addProduct"
                    quickMode={quickMode}
                    hideInQuickMode={true}
                >
                    <ProductSpecifications
                        specifications={formData.specifications || { additionalInfo: {}, keyFeatures: [] }}
                        onChange={handleSpecificationsChange}
                    />
                </CollapsibleSection>

                {/* Clothing Specs - Hidden in Quick Mode */}
                <CollapsibleSection
                    id="clothing-specs"
                    title="Clothing Details"
                    icon={<FiBox size={20} />}
                    defaultOpen={false}
                    persistKey="addProduct"
                    quickMode={quickMode}
                    hideInQuickMode={true}
                >
                    <ClothingSpecs
                        data={formData.clothingSpecs || {}}
                        onChange={(clothingSpecs) => handleChange({ target: { name: 'clothingSpecs', value: clothingSpecs } } as React.ChangeEvent<HTMLInputElement>)}
                    />
                </CollapsibleSection>

                {/* Variants - Only for Variant Products, Hidden in Quick Mode */}
                {productType === 'variant' && !quickMode && (
                    <CollapsibleSection
                        id="variants"
                        title={`Variants (${variants.length})`}
                        icon={<FiLayers size={20} />}
                        persistKey="addProduct"
                    >
                        <ProductVariants
                            hasVariants={hasVariants}
                            setHasVariants={setHasVariants}
                            variants={variants}
                            handleAddVariant={handleAddVariant}
                            handleRemoveVariant={handleRemoveVariant}
                            handleVariantChange={handleVariantChange}
                            handleVariantSpecificationChange={handleVariantSpecificationChange}
                            handleVariantSpecificationKeyChange={handleVariantSpecificationKeyChange}
                            handleAddSpecification={handleAddSpecification}
                            handleRemoveSpecification={handleRemoveSpecification}
                            handleGenerateSKU={handleGenerateSKU}
                            handleVariantImageFile={handleVariantImageFile}
                            variantImageFiles={variantImageFiles}
                            variantAdditionalImageFiles={variantAdditionalImageFiles}
                            handleAddVariantImage={handleAddVariantImage}
                            handleRemoveVariantImage={handleRemoveVariantImage}
                            handleVariantImageUrlChange={handleVariantImageUrlChange}
                            handleVariantAdditionalImageFile={handleVariantAdditionalImageFile}
                            getImagePreview={getImagePreview}
                            setVariants={setVariants}
                            tagCategories={tagCategories}
                            errors={typeof errors.variants === 'string' ? errors.variants : undefined}
                        />
                    </CollapsibleSection>
                )}

                {/* Inventory - Only for Simple Products, Hidden in Quick Mode */}
                {productType === 'simple' && !quickMode && (
                    <CollapsibleSection
                        id="inventory"
                        title="Inventory"
                        icon={<FiBox size={20} />}
                        persistKey="addProduct"
                    >
                        <ProductInventory
                            formData={safeFormData}
                            handleChange={handleChange}
                            errors={errors}
                        />
                    </CollapsibleSection>
                )}

                {/* Form Actions - Sticky Bar */}
                <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-slate-200 -mx-6 px-6 py-4 -mb-6 flex items-center justify-between gap-4 shadow-lg shadow-slate-200/50 rounded-b-2xl z-10">
                    <div className="text-sm text-text-secondary">
                        {quickMode ? (
                            <span className="flex items-center gap-2">
                                <FiZap className="text-amber-500" />
                                Quick mode: Only essential fields required
                            </span>
                        ) : (
                            <span>Fill in all required fields to create your product</span>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate('/admin/products')}
                            className="px-6 py-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-highlight rounded-lg transition-colors font-medium"
                        >
                            Cancel
                        </button>

                        {/* Save & Add Another - Only in Quick Mode for new products */}
                        {quickMode && !isEditMode && (
                            <button
                                type="button"
                                onClick={handleSaveAndAddAnother}
                                disabled={loading}
                                className="flex items-center gap-2 px-6 py-2.5 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors font-medium disabled:opacity-50"
                            >
                                <FiPlus className="text-lg" />
                                <span>Save & Add Another</span>
                            </button>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-accent transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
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
                </div>
            </form>
        </div>
    );
}
