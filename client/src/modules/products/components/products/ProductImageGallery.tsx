import React from 'react';
import { FiStar } from 'react-icons/fi';

interface ProductImageGalleryProps {
    images: string[];
    activeImage: string;
    onImageSelect: (image: string) => void;
    productName: string;
    isFeatured?: boolean;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
    images,
    activeImage,
    onImageSelect,
    productName,
    isFeatured,
}) => {
    return (
        <div className="bg-white pl-3 py-2">
            {/* Desktop/Laptop: Side-by-side layout */}
            <div className="hidden lg:flex gap-2">
                {/* Thumbnail images - Left side */}
                {images.length > 1 && (
                    <div className="flex flex-col gap-2 w-14">
                        {images.map((img, idx) => (
                            <button
                                key={idx}
                                onClick={() => onImageSelect(img)}
                                className={`aspect-square rounded-lg border-2 overflow-hidden transition-all ${activeImage === img
                                    ? 'border-indigo-600 ring-2 ring-indigo-200'
                                    : 'border-gray-200 hover:border-indigo-300'
                                    }`}
                            >
                                <img src={img} alt="" className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                )}

                {/* Main image - Right side */}
                <div className="flex-1 aspect-square bg-white rounded-xl overflow-hidden shadow-sm relative">
                    {activeImage && (
                        <img
                            src={activeImage}
                            alt={productName}
                            className="w-full h-full object-contain"
                        />
                    )}
                    {isFeatured && (
                        <div className="absolute top-4 right-4 bg-yellow-400 text-white p-2 rounded-full shadow-sm">
                            <FiStar className="text-xl fill-current" />
                        </div>
                    )}
                </div>
            </div>

            {/* Mobile/Tablet: Stacked layout */}
            <div className="lg:hidden">
                <div className="aspect-square bg-white rounded-xl overflow-hidden shadow-sm mb-4 relative">
                    {activeImage && (
                        <img
                            src={activeImage}
                            alt={productName}
                            className="w-full h-full object-contain"
                        />
                    )}
                    {isFeatured && (
                        <div className="absolute top-4 right-4 bg-yellow-400 text-white p-2 rounded-full shadow-sm">
                            <FiStar className="text-xl fill-current" />
                        </div>
                    )}
                </div>

                {images.length > 1 && (
                    <div className="grid grid-cols-5 gap-2">
                        {images.map((img, idx) => (
                            <button
                                key={idx}
                                onClick={() => onImageSelect(img)}
                                className={`aspect-square rounded-lg border-2 overflow-hidden ${activeImage === img ? 'border-indigo-600' : 'border-transparent'
                                    }`}
                            >
                                <img src={img} alt="" className="w-full h-full object-cover" />
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
