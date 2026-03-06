import React from 'react';
import type { ProductVariant } from '@/types/product';

interface ProductSpecificationsProps {
    selectedVariant: ProductVariant | null;
    product: {
        specifications?: {
            keyFeatures?: string[];
            additionalInfo?: {
                manufacturer?: string;
                packer?: string;
                importer?: string;
                itemWeight?: string;
                dimensions?: string;
                netQuantity?: string;
                genericName?: string;
                countryOfOrigin?: string;
            };
        };
    };
}

export const ProductSpecifications: React.FC<ProductSpecificationsProps> = ({
    selectedVariant,
    product,
}) => {
    const additionalInfo = product.specifications?.additionalInfo;
    const hasAdditionalInfo = additionalInfo && Object.keys(additionalInfo).some(
        key => additionalInfo[key as keyof typeof additionalInfo]
    );

    return (
        <div className="mt-8 space-y-6">
            {/* Product Details (Dynamic Specifications) */}
            {selectedVariant?.specifications && Object.keys(selectedVariant.specifications).length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-900">Product Details</h2>
                    </div>
                    <div className="p-8">
                        <table className="w-full">
                            <tbody className="divide-y divide-gray-200">
                                {Object.entries(selectedVariant.specifications).map(([key, value]) => (
                                    value && (
                                        <tr key={key} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3 capitalize">
                                                {key.replace(/([A-Z])/g, ' $1').trim()}
                                            </td>
                                            <td className="py-4 px-4 text-sm text-gray-600">{value}</td>
                                        </tr>
                                    )
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* About This Item / Key Features */}
            {product.specifications?.keyFeatures && product.specifications.keyFeatures.length > 0 && (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-900">About This Item</h2>
                    </div>
                    <div className="p-8">
                        <ul className="space-y-3">
                            {product.specifications.keyFeatures.map((feature, index) => (
                                <li key={index} className="flex items-start gap-3 text-gray-700">
                                    <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-indigo-600 mt-2"></span>
                                    <span className="text-sm leading-relaxed">{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Additional Information */}
            {hasAdditionalInfo && (
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className="px-8 py-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-900">Additional Information</h2>
                    </div>
                    <div className="p-8">
                        <table className="w-full">
                            <tbody className="divide-y divide-gray-200">
                                {additionalInfo!.manufacturer && (
                                    <tr className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3 align-top">Manufacturer</td>
                                        <td className="py-4 px-4 text-sm text-gray-600">{additionalInfo!.manufacturer}</td>
                                    </tr>
                                )}
                                {additionalInfo!.packer && (
                                    <tr className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3 align-top">Packer</td>
                                        <td className="py-4 px-4 text-sm text-gray-600">{additionalInfo!.packer}</td>
                                    </tr>
                                )}
                                {additionalInfo!.importer && (
                                    <tr className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3 align-top">Importer</td>
                                        <td className="py-4 px-4 text-sm text-gray-600">{additionalInfo!.importer}</td>
                                    </tr>
                                )}
                                {additionalInfo!.itemWeight && (
                                    <tr className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Item Weight</td>
                                        <td className="py-4 px-4 text-sm text-gray-600">{additionalInfo!.itemWeight}</td>
                                    </tr>
                                )}
                                {additionalInfo!.dimensions && (
                                    <tr className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Dimensions</td>
                                        <td className="py-4 px-4 text-sm text-gray-600">{additionalInfo!.dimensions}</td>
                                    </tr>
                                )}
                                {additionalInfo!.netQuantity && (
                                    <tr className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Net Quantity</td>
                                        <td className="py-4 px-4 text-sm text-gray-600">{additionalInfo!.netQuantity}</td>
                                    </tr>
                                )}
                                {additionalInfo!.genericName && (
                                    <tr className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Generic Name</td>
                                        <td className="py-4 px-4 text-sm text-gray-600">{additionalInfo!.genericName}</td>
                                    </tr>
                                )}
                                {additionalInfo!.countryOfOrigin && (
                                    <tr className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-semibold text-gray-700 w-1/3">Country of Origin</td>
                                        <td className="py-4 px-4 text-sm text-gray-600">{additionalInfo!.countryOfOrigin}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};
