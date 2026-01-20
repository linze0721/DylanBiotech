import React, { useMemo } from 'react';
import type { ProductVariant } from '../../types/product';

interface VariantSelectorProps {
    variants: ProductVariant[];
    selectedVariant: ProductVariant | null;
    onVariantChange: (variant: ProductVariant) => void;
    productImage: string;
}

interface GroupedVariants {
    [key: string]: {
        [value: string]: ProductVariant[];
    };
}

export const VariantSelector: React.FC<VariantSelectorProps> = ({
    variants,
    selectedVariant,
    onVariantChange,
    productImage,
}) => {
    // Group variants by their attributes
    const groupedVariants = useMemo(() => {
        const grouped: GroupedVariants = {};

        variants.forEach(variant => {
            Object.entries(variant.specifications || {}).forEach(([key, value]) => {
                if (!grouped[key]) grouped[key] = {};
                if (!grouped[key][value as string]) grouped[key][value as string] = [];
                grouped[key][value as string].push(variant);
            });
        });

        return grouped;
    }, [variants]);

    // Extract selected color and size
    const selectedAttributes = selectedVariant?.specifications || {};
    const selectedColor = selectedAttributes.Color || selectedAttributes.color;
    const selectedSize = selectedAttributes.Size || selectedAttributes.size;

    // Get variants filtered by selected color
    const colorFilteredVariants = useMemo(() => {
        if (!selectedColor) return variants;
        return variants.filter(v =>
            (v.specifications?.Color || v.specifications?.color) === selectedColor
        );
    }, [variants, selectedColor]);

    // Get unique colors with their first variant for image display
    const colorOptions = useMemo(() => {
        const colors: { [key: string]: ProductVariant } = {};
        variants.forEach(variant => {
            const color = variant.specifications?.Color || variant.specifications?.color;
            if (color && !colors[color]) {
                colors[color] = variant;
            }
        }); return Object.entries(colors).map(([color, variant]) => ({
            color,
            variant,
            price: variant.price,
        }));
    }, [variants]);

    // Get unique sizes for selected color
    const sizeOptions = useMemo(() => {
        const sizes = new Set<string>();
        colorFilteredVariants.forEach(variant => {
            const size = variant.specifications?.Size || variant.specifications?.size;
            if (size) sizes.add(size as string);
        });
        return Array.from(sizes);
    }, [colorFilteredVariants]);

    const handleColorSelect = (colorVariant: ProductVariant) => {
        onVariantChange(colorVariant);
    };

    const handleSizeSelect = (size: string) => {
        // Find variant with selected color and new size
        const variant = colorFilteredVariants.find(v =>
            (v.specifications?.Size || v.specifications?.size) === size
        );
        if (variant) {
            onVariantChange(variant);
        }
    };

    // If no color/size structure, show simple grid
    if (!groupedVariants.Color && !groupedVariants.color) {
        return (
            <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                    Select Variant
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {variants.map((variant) => (
                        <button
                            key={variant._id}
                            onClick={() => onVariantChange(variant)}
                            className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${selectedVariant?._id === variant._id
                                ? 'border-indigo-600 bg-indigo-50'
                                : 'border-gray-200 hover:border-indigo-300'
                                }`}
                        >
                            <span className="text-sm font-medium text-gray-900 mb-1">
                                {Object.values(variant.specifications || {}).join(', ')}
                            </span>
                            <span className="text-sm font-bold text-gray-700">
                                ₹{variant.price.toFixed(2)}
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 mb-8">
            {/* Color Selection */}
            {colorOptions.length > 0 && (
                <div>
                    <div className="flex items-baseline gap-2 mb-3">
                        <label className="text-sm font-semibold text-gray-900">
                            Colour:
                        </label>
                        <span className="text-sm text-gray-700">{selectedColor}</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {colorOptions.slice(0, 5).map(({ color, variant, price }) => (
                            <button
                                key={color}
                                onClick={() => handleColorSelect(variant)}
                                className={`relative border-2 rounded-lg overflow-hidden transition-all ${selectedColor === color
                                    ? 'border-indigo-600 shadow-md'
                                    : 'border-gray-200 hover:border-gray-300'
                                    }`}
                                style={{ width: '70px' }}
                            >
                                <div className="aspect-square bg-gray-50">
                                    <img
                                        src={variant.image || productImage}
                                        alt={color}
                                        className="w-full h-full object-contain p-1"
                                    />
                                </div>
                                <div className="text-[10px] font-semibold text-center py-1 bg-white border-t">
                                    ₹{price.toFixed(2)}
                                </div>
                                {selectedColor === color && (
                                    <div className="absolute top-0 right-0 bg-indigo-600 text-white p-0.5 rounded-bl">
                                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                    </div>
                                )}
                            </button>
                        ))}

                        {colorOptions.length > 5 && (
                            <button className="flex items-center justify-center border-2 border-gray-200 rounded-lg p-2 hover:border-gray-300 transition-all"
                                style={{ width: '70px', minHeight: '90px' }}>
                                <div className="text-center">
                                    <div className="text-xs font-semibold text-gray-700">See {colorOptions.length - 5}</div>
                                    <div className="text-[10px] text-gray-500">options</div>
                                    <div className="text-[9px] text-gray-400 mt-1">with no</div>
                                    <div className="text-[9px] text-gray-400">featured offers</div>
                                </div>
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* Size Selection */}
            {sizeOptions.length > 0 && (
                <div>
                    <div className="flex items-baseline gap-2 mb-3">
                        <label className="text-sm font-semibold text-gray-900">
                            Size:
                        </label>
                        <span className="text-sm text-gray-700">{selectedSize}</span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {sizeOptions.map((size) => (
                            <button
                                key={size}
                                onClick={() => handleSizeSelect(size)}
                                className={`px-6 py-2 border-2 rounded hover:bg-gray-50 transition-all font-medium ${selectedSize === size
                                    ? 'border-indigo-600 bg-indigo-50 text-indigo-600'
                                    : 'border-gray-300 text-gray-700'
                                    }`}
                            >
                                {size}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
