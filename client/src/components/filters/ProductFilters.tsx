// src/components/filters/ProductFilters.tsx
import React, { useEffect, useState } from 'react';
import { FiChevronDown, FiChevronUp, FiX } from 'react-icons/fi';
import { getTagCategories } from '../../api/tagCategoryAPI';
import { getCategories } from '../../api/categoryAPI';
import type { TagCategory } from '../../types/tagCategory';
import type { Category } from '../../types/category';

interface ProductFiltersProps {
    selectedTagCategories: string[];
    selectedMainCategory: string;
    selectedSubCategory: string;
    onTagCategoryChange: (tagCategories: string[]) => void;
    onMainCategoryChange: (categoryId: string) => void;
    onSubCategoryChange: (categoryId: string) => void;
    onClearFilters: () => void;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({
    selectedTagCategories,
    selectedMainCategory,
    selectedSubCategory,
    onTagCategoryChange,
    onMainCategoryChange,
    onSubCategoryChange,
    onClearFilters,
}) => {
    const [tagCategories, setTagCategories] = useState<TagCategory[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [expandedSections, setExpandedSections] = useState({
        tagCategories: true,
        categories: true,
    });
    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

    useEffect(() => {
        const fetchFilterOptions = async () => {
            const [tags, cats] = await Promise.all([
                getTagCategories(),
                getCategories()
            ]);
            setTagCategories(tags);
            setCategories(cats);
        };
        fetchFilterOptions();
    }, []);

    // Auto-expand category if selected
    useEffect(() => {
        if (selectedMainCategory) {
            setExpandedCategory(selectedMainCategory);
        } else if (selectedSubCategory) {
            // Find parent of subcategory
            const subCat = categories.find(c => c._id === selectedSubCategory);
            if (subCat) {
                const parentId = typeof subCat.parent === 'object' ? subCat.parent?._id : subCat.parent;
                if (parentId) {
                    setExpandedCategory(parentId);
                    // Also ensure main category is selected if not already
                    if (!selectedMainCategory) {
                        onMainCategoryChange(parentId);
                    }
                }
            }
        }
    }, [selectedMainCategory, selectedSubCategory, categories]);

    const handleTagCategoryToggle = (tagName: string) => {
        if (selectedTagCategories.includes(tagName)) {
            onTagCategoryChange(selectedTagCategories.filter(t => t !== tagName));
        } else {
            onTagCategoryChange([...selectedTagCategories, tagName]);
        }
    };

    const toggleSection = (section: 'tagCategories' | 'categories') => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    // Filter main categories (no parent) and get sub-categories for a parent
    const mainCategories = categories.filter(cat => !cat.parent);
    const getSubCategories = (parentId: string) =>
        categories.filter(cat => {
            if (typeof cat.parent === 'string') return cat.parent === parentId;
            if (typeof cat.parent === 'object' && cat.parent) return cat.parent._id === parentId;
            return false;
        });

    const hasActiveFilters = selectedTagCategories.length > 0 || selectedMainCategory || selectedSubCategory;

    return (
        <div className="bg-white rounded-2xl shadow-md p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Filters</h3>
                {hasActiveFilters && (
                    <button
                        onClick={onClearFilters}
                        className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700 font-medium"
                    >
                        <FiX className="text-lg" />
                        Clear All
                    </button>
                )}
            </div>

            {/* Tag Categories Section */}
            <div className="mb-6 border-b border-gray-200 pb-6">
                <button
                    onClick={() => toggleSection('tagCategories')}
                    className="flex items-center justify-between w-full mb-3"
                >
                    <h4 className="font-semibold text-gray-900">Tags</h4>
                    {expandedSections.tagCategories ? (
                        <FiChevronUp className="text-gray-500" />
                    ) : (
                        <FiChevronDown className="text-gray-500" />
                    )}
                </button>
                {expandedSections.tagCategories && (
                    <div className="space-y-2">
                        {tagCategories.map((tag) => {
                            const isSelected = selectedTagCategories.includes(tag.name);
                            return (
                                <label
                                    key={tag._id}
                                    className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-indigo-50' : 'hover:bg-gray-50'
                                        }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => handleTagCategoryToggle(tag.name)}
                                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <div className="flex-1 flex items-center justify-between">
                                        <span className={`text-sm ${isSelected ? 'text-indigo-700 font-medium' : 'text-gray-700'}`}>
                                            {tag.name}
                                        </span>
                                        {tag.color && (
                                            <span
                                                className="w-3 h-3 rounded-full"
                                                style={{ backgroundColor: tag.color }}
                                            />
                                        )}
                                    </div>
                                </label>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Categories Section */}
            <div className="mb-6">
                <button
                    onClick={() => toggleSection('categories')}
                    className="flex items-center justify-between w-full mb-3"
                >
                    <h4 className="font-semibold text-gray-900">Categories</h4>
                    {expandedSections.categories ? (
                        <FiChevronUp className="text-gray-500" />
                    ) : (
                        <FiChevronDown className="text-gray-500" />
                    )}
                </button>
                {expandedSections.categories && (
                    <div className="space-y-2">
                        {mainCategories.map((category) => {
                            const subCats = getSubCategories(category._id);
                            const isExpanded = expandedCategory === category._id;
                            const isSelected = selectedMainCategory === category._id;

                            return (
                                <div key={category._id}>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => {
                                                onMainCategoryChange(isSelected ? '' : category._id);
                                                if (!isSelected) {
                                                    setExpandedCategory(category._id);
                                                }
                                            }}
                                            className={`flex-1 text-left px-3 py-2 rounded-lg transition-colors ${isSelected
                                                ? 'bg-indigo-50 text-indigo-700 font-medium'
                                                : 'text-gray-700 hover:bg-gray-50'
                                                }`}
                                        >
                                            {category.name}
                                        </button>
                                        {subCats.length > 0 && (
                                            <button
                                                onClick={() =>
                                                    setExpandedCategory(isExpanded ? null : category._id)
                                                }
                                                className="p-2 text-gray-400 hover:text-gray-600"
                                            >
                                                {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
                                            </button>
                                        )}
                                    </div>

                                    {/* Sub-categories */}
                                    {isExpanded && subCats.length > 0 && (
                                        <div className="ml-4 mt-2 space-y-1 border-l-2 border-gray-200 pl-3">
                                            {subCats.map((subCat) => (
                                                <button
                                                    key={subCat._id}
                                                    onClick={() =>
                                                        onSubCategoryChange(
                                                            selectedSubCategory === subCat._id ? '' : subCat._id
                                                        )
                                                    }
                                                    className={`block w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${selectedSubCategory === subCat._id
                                                        ? 'bg-indigo-50 text-indigo-700 font-medium'
                                                        : 'text-gray-600 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {subCat.name}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Active Filters Display */}
            {hasActiveFilters && (
                <div className="pt-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500 mb-2">Active Filters:</p>
                    <div className="flex flex-wrap gap-2">
                        {selectedTagCategories.map((tag) => (
                            <span
                                key={tag}
                                className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium"
                            >
                                {tag}
                                <button
                                    onClick={() => handleTagCategoryToggle(tag)}
                                    className="hover:text-indigo-900"
                                >
                                    <FiX className="text-sm" />
                                </button>
                            </span>
                        ))}
                        {selectedMainCategory && (
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                                {mainCategories.find(c => c._id === selectedMainCategory)?.name}
                                <button
                                    onClick={() => onMainCategoryChange('')}
                                    className="hover:text-purple-900"
                                >
                                    <FiX className="text-sm" />
                                </button>
                            </span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductFilters;
