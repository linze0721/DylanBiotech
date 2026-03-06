// src/components/filters/ProductFilters.tsx
import React, { useEffect, useState } from 'react';
import { FiChevronDown, FiX, FiTag, FiGrid, FiCheck, FiFilter } from 'react-icons/fi';
import { getTagCategories } from '@/api/tagCategoryAPI';
import { getCategories } from '@/api/categoryAPI';
import type { TagCategory } from '@/types/tagCategory';
import type { Category } from '@/types/category';

interface ProductFiltersProps {
    selectedTagCategories: string[];
    selectedMainCategory: string;
    selectedSubCategory: string;
    selectedSize: string;
    selectedColor: string;
    onTagCategoryChange: (tagCategories: string[]) => void;
    onMainCategoryChange: (categoryId: string) => void;
    onSubCategoryChange: (categoryId: string) => void;
    onSizeChange: (size: string) => void;
    onColorChange: (color: string) => void;
    onClearFilters: () => void;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({
    selectedTagCategories,
    selectedMainCategory,
    selectedSubCategory,
    selectedSize,
    selectedColor,
    onTagCategoryChange,
    onMainCategoryChange,
    onSubCategoryChange,
    onSizeChange,
    onColorChange,
    onClearFilters,
}) => {
    const [tagCategories, setTagCategories] = useState<TagCategory[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [expandedSections, setExpandedSections] = useState({
        tagCategories: true,
        categories: true,
        colors: true,
        sizes: true,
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
            const subCat = categories.find(c => c._id === selectedSubCategory);
            if (subCat) {
                const parentId = typeof subCat.parent === 'object' && subCat.parent !== null ? subCat.parent?._id : subCat.parent;
                if (parentId) {
                    setExpandedCategory(parentId);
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

    const mainCategories = categories.filter(cat => !cat.parent);
    const getSubCategories = (parentId: string) =>
        categories.filter(cat => {
            if (typeof cat.parent === 'string') return cat.parent === parentId;
            if (typeof cat.parent === 'object' && cat.parent !== null && cat.parent) return cat.parent._id === parentId;
            return false;
        });

    const hasActiveFilters = selectedTagCategories.length > 0 || selectedMainCategory || selectedSubCategory || selectedSize || selectedColor;
    const activeFilterCount = selectedTagCategories.length + (selectedMainCategory ? 1 : 0) + (selectedSubCategory ? 1 : 0) + (selectedSize ? 1 : 0) + (selectedColor ? 1 : 0);

    return (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-100/50 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <FiFilter className="text-white text-lg" />
                        <h3 className="text-lg font-bold text-white">Filters</h3>
                        {activeFilterCount > 0 && (
                            <span className="bg-white/20 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                                {activeFilterCount}
                            </span>
                        )}
                    </div>
                    {hasActiveFilters && (
                        <button
                            onClick={onClearFilters}
                            className="flex items-center gap-1 text-sm text-white/90 hover:text-white font-medium transition-colors"
                        >
                            <FiX className="text-base" />
                            Clear
                        </button>
                    )}
                </div>
            </div>

            <div className="p-5 space-y-6">
                {/* Active Filters Pills */}
                {hasActiveFilters && (
                    <div className="flex flex-wrap gap-2">
                        {selectedTagCategories.map((tag) => (
                            <span
                                key={tag}
                                className="group inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-100 hover:border-indigo-200 transition-all cursor-pointer"
                                onClick={() => handleTagCategoryToggle(tag)}
                            >
                                {tag}
                                <FiX className="text-indigo-400 group-hover:text-indigo-600 transition-colors" />
                            </span>
                        ))}
                        {selectedMainCategory && (
                            <span
                                className="group inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 rounded-full text-xs font-semibold border border-purple-100 hover:border-purple-200 transition-all cursor-pointer"
                                onClick={() => onMainCategoryChange('')}
                            >
                                {mainCategories.find(c => c._id === selectedMainCategory)?.name}
                                <FiX className="text-purple-400 group-hover:text-purple-600 transition-colors" />
                            </span>
                        )}
                        {selectedSubCategory && (
                            <span
                                className="group inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-pink-50 to-rose-50 text-pink-700 rounded-full text-xs font-semibold border border-pink-100 hover:border-pink-200 transition-all cursor-pointer"
                                onClick={() => onSubCategoryChange('')}
                            >
                                {categories.find(c => c._id === selectedSubCategory)?.name}
                                <FiX className="text-pink-400 group-hover:text-pink-600 transition-colors" />
                            </span>
                        )}
                        {selectedColor && (
                            <span
                                className="group inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-rose-50 to-orange-50 text-rose-700 rounded-full text-xs font-semibold border border-rose-100 hover:border-rose-200 transition-all cursor-pointer"
                                onClick={() => onColorChange('')}
                            >
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedColor.toLowerCase() }} />
                                {selectedColor}
                                <FiX className="text-rose-400 group-hover:text-rose-600 transition-colors" />
                            </span>
                        )}
                        {selectedSize && (
                            <span
                                className="group inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 rounded-full text-xs font-semibold border border-blue-100 hover:border-blue-200 transition-all cursor-pointer"
                                onClick={() => onSizeChange('')}
                            >
                                Size: {selectedSize}
                                <FiX className="text-blue-400 group-hover:text-blue-600 transition-colors" />
                            </span>
                        )}
                    </div>
                )}

                {/* Tag Categories Section */}
                <div>
                    <button
                        onClick={() => toggleSection('tagCategories')}
                        className="flex items-center justify-between w-full group"
                    >
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-indigo-100 rounded-lg">
                                <FiTag className="text-indigo-600 text-sm" />
                            </div>
                            <h4 className="font-semibold text-gray-800">Tags</h4>
                        </div>
                        <FiChevronDown
                            className={`text-gray-400 group-hover:text-gray-600 transition-all duration-300 ${expandedSections.tagCategories ? 'rotate-180' : ''
                                }`}
                        />
                    </button>

                    <div className={`overflow-hidden transition-all duration-300 ease-out ${expandedSections.tagCategories ? 'max-h-96 opacity-100 mt-3' : 'max-h-0 opacity-0'
                        }`}>
                        {/* Compact Pill Layout */}
                        <div className="flex flex-wrap gap-2">
                            {tagCategories.map((tag) => {
                                const isSelected = selectedTagCategories.includes(tag.name);
                                return (
                                    <button
                                        key={tag._id}
                                        onClick={() => handleTagCategoryToggle(tag.name)}
                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${isSelected
                                            ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-200'
                                            : 'bg-white border-2 border-gray-200 text-gray-700 hover:border-rose-300 hover:bg-rose-50'
                                            }`}
                                    >
                                        {/* Check icon or color dot */}
                                        {isSelected ? (
                                            <FiCheck className="text-white" strokeWidth={3} />
                                        ) : tag.color ? (
                                            <span
                                                className="w-3 h-3 rounded-full"
                                                style={{ backgroundColor: tag.color }}
                                            />
                                        ) : null}
                                        {tag.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

                {/* Color Section */}
                <div>
                    <button
                        onClick={() => toggleSection('colors' as any)}
                        className="flex items-center justify-between w-full group"
                    >
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-rose-100 rounded-lg">
                                <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-tr from-rose-500 to-orange-400" />
                            </div>
                            <h4 className="font-semibold text-gray-800">Colors</h4>
                        </div>
                        <FiChevronDown className={`text-gray-400 group-hover:text-gray-600 transition-all duration-300 ${(expandedSections as any).colors ? 'rotate-180' : ''}`} />
                    </button>
                    <div className={`overflow-hidden transition-all duration-300 ease-out ${(expandedSections as any).colors ? 'max-h-64 opacity-100 mt-3' : 'max-h-0 opacity-0'}`}>
                        <div className="flex flex-wrap gap-2">
                            {['Red', 'Blue', 'Green', 'Black', 'White', 'Yellow', 'Pink', 'Purple', 'Orange', 'Grey'].map(color => (
                                <button
                                    key={color}
                                    onClick={() => onColorChange(selectedColor === color ? '' : color)}
                                    className={`w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center transition-all ${selectedColor === color ? 'ring-2 ring-indigo-500 scale-110' : 'hover:scale-105'
                                        }`}
                                    style={{ backgroundColor: color.toLowerCase() }}
                                    title={color}
                                >
                                    {selectedColor === color && <FiCheck className={color.toLowerCase() === 'white' ? 'text-black' : 'text-white'} />}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

                {/* Size Section */}
                <div>
                    <button
                        onClick={() => toggleSection('sizes' as any)}
                        className="flex items-center justify-between w-full group"
                    >
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-blue-100 rounded-lg">
                                <span className="text-xs font-bold text-blue-600">S/M</span>
                            </div>
                            <h4 className="font-semibold text-gray-800">Sizes</h4>
                        </div>
                        <FiChevronDown className={`text-gray-400 group-hover:text-gray-600 transition-all duration-300 ${(expandedSections as any).sizes ? 'rotate-180' : ''}`} />
                    </button>
                    <div className={`overflow-hidden transition-all duration-300 ease-out ${(expandedSections as any).sizes ? 'max-h-64 opacity-100 mt-3' : 'max-h-0 opacity-0'}`}>
                        <div className="flex flex-wrap gap-2">
                            {['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'].map(size => (
                                <button
                                    key={size}
                                    onClick={() => onSizeChange(selectedSize === size ? '' : size)}
                                    className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${selectedSize === size
                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                                        : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300 hover:text-indigo-600'
                                        }`}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

                {/* Categories Section */}
                <div>
                    <button
                        onClick={() => toggleSection('categories')}
                        className="flex items-center justify-between w-full group"
                    >
                        <div className="flex items-center gap-2">
                            <div className="p-1.5 bg-purple-100 rounded-lg">
                                <FiGrid className="text-purple-600 text-sm" />
                            </div>
                            <h4 className="font-semibold text-gray-800">Categories</h4>
                        </div>
                        <FiChevronDown
                            className={`text-gray-400 group-hover:text-gray-600 transition-all duration-300 ${expandedSections.categories ? 'rotate-180' : ''
                                }`}
                        />
                    </button>

                    <div className={`overflow-hidden transition-all duration-300 ease-out ${expandedSections.categories ? 'max-h-[500px] opacity-100 mt-3' : 'max-h-0 opacity-0'
                        }`}>
                        <div className="space-y-1">
                            {mainCategories.map((category) => {
                                const subCats = getSubCategories(category._id);
                                const isExpanded = expandedCategory === category._id;
                                const isSelected = selectedMainCategory === category._id;

                                return (
                                    <div key={category._id} className="rounded-xl overflow-hidden">
                                        <div className="flex items-center">
                                            <button
                                                onClick={() => {
                                                    onMainCategoryChange(isSelected ? '' : category._id);
                                                    if (!isSelected) {
                                                        setExpandedCategory(category._id);
                                                    }
                                                }}
                                                className={`flex-1 text-left px-3 py-2.5 rounded-l-xl transition-all duration-200 ${isSelected
                                                    ? 'bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700 font-medium'
                                                    : 'text-gray-700 hover:bg-gray-50'
                                                    }`}
                                            >
                                                {category.name}
                                            </button>
                                            {subCats.length > 0 && (
                                                <button
                                                    onClick={() => setExpandedCategory(isExpanded ? null : category._id)}
                                                    className={`p-2.5 transition-all duration-200 rounded-r-xl ${isSelected ? 'bg-gradient-to-r from-pink-50 to-rose-50' : 'hover:bg-gray-50'
                                                        }`}
                                                >
                                                    <FiChevronDown
                                                        className={`text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''
                                                            }`}
                                                    />
                                                </button>
                                            )}
                                        </div>

                                        {/* Sub-categories */}
                                        <div className={`overflow-hidden transition-all duration-300 ease-out ${isExpanded && subCats.length > 0 ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0'
                                            }`}>
                                            <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-purple-200 pl-3 py-1">
                                                {subCats.map((subCat) => {
                                                    const isSubSelected = selectedSubCategory === subCat._id;
                                                    return (
                                                        <button
                                                            key={subCat._id}
                                                            onClick={() => onSubCategoryChange(isSubSelected ? '' : subCat._id)}
                                                            className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 ${isSubSelected
                                                                ? 'bg-gradient-to-r from-pink-50 to-rose-50 text-pink-700 font-medium shadow-sm'
                                                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                                                                }`}
                                                        >
                                                            {subCat.name}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductFilters;
