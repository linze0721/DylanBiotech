import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button } from '@dylan/ui';
import {
    FiArrowLeft,
    FiEdit,
    FiPackage,
    FiLayers,
    FiImage,
    FiCheck,
    FiX,
    FiStar,
} from 'react-icons/fi';
import { getProduct, type Product, type ProductVariant, getProductVariants } from '../../services/productApi';

export default function ViewProduct() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [product, setProduct] = useState<Product | null>(null);
    const [variants, setVariants] = useState<ProductVariant[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeImage, setActiveImage] = useState<string>('');

    useEffect(() => {
        async function loadProduct() {
            if (!id) return;
            try {
                setLoading(true);
                const data = await getProduct(id);
                setProduct(data);
                setActiveImage(data.image);

                // Load variants
                try {
                    const variantsData = await getProductVariants(id);
                    setVariants(variantsData);
                } catch (err) {
                    console.error('Failed to load variants:', err);
                }
            } catch (err) {
                setError('Failed to load product details');
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        loadProduct();
    }, [id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="p-6">
                <div className="bg-red-50 text-red-600 p-4 rounded-lg flex items-center gap-2">
                    <FiX className="text-xl" />
                    {error || 'Product not found'}
                </div>
                <Button
                    variant="ghost"
                    onClick={() => navigate('/admin/products')}
                    className="mt-4"
                    leftIcon={<FiArrowLeft />}
                >
                    Back to Products
                </Button>
            </div>
        );
    }

    const allImages = [product.image, ...(product.images || [])].filter(Boolean);

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        onClick={() => navigate('/admin/products')}
                        className="p-2 rounded-full"
                    >
                        <FiArrowLeft className="text-xl" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{product.name}</h1>
                        <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                            <span className="font-mono">{product._id}</span>
                            <span>•</span>
                            <span>Created {new Date(product.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
                <Link
                    to={`/admin/products/${product._id}/edit`}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors"
                >
                    <FiEdit /> Edit Product
                </Link>
            </div >

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Images & Key Info */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Images */}
                    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                        <div className="aspect-square bg-slate-50 relative">
                            {activeImage ? (
                                <img
                                    src={activeImage}
                                    alt={product.name}
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <div className="flex items-center justify-center h-full text-slate-400">
                                    <FiImage className="text-4xl" />
                                </div>
                            )}
                            {product.featured && (
                                <div className="absolute top-4 right-4 bg-yellow-400 text-white p-2 rounded-full shadow-sm">
                                    <FiStar className="text-xl fill-current" />
                                </div>
                            )}
                        </div>
                        {allImages.length > 1 && (
                            <div className="p-4 grid grid-cols-4 gap-2">
                                {allImages.map((img, idx) => (
                                    <Button
                                        key={idx}
                                        variant="ghost"
                                        onClick={() => setActiveImage(img)}
                                        className={`block aspect-square rounded-lg border-2 overflow-hidden p-0 min-h-0 h-auto ${activeImage === img ? 'border-primary' : 'border-transparent'
                                            }`}
                                    >
                                        <img src={img} alt="" className="w-full h-full object-cover" />
                                    </Button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Status Card */}
                    <div className="bg-white rounded-xl border border-slate-200 p-6">
                        <h3 className="text-sm font-medium text-slate-500 mb-4">Status & Visibility</h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-slate-700">Status</span>
                                <span
                                    className={`px-2 py-1 text-xs font-medium rounded-full ${product.isActive
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                        }`}
                                >
                                    {product.isActive ? 'Active' : 'Inactive'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-slate-700">Featured</span>
                                {product.featured ? (
                                    <span className="flex items-center gap-1 text-yellow-600 text-sm font-medium">
                                        <FiCheck /> Yes
                                    </span>
                                ) : (
                                    <span className="text-slate-500 text-sm">No</span>
                                )}
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-slate-700">Rating</span>
                                <div className="flex items-center gap-1">
                                    <FiStar className="text-yellow-400 fill-current" />
                                    <span className="font-medium">{product.rating || 0}</span>
                                    <span className="text-slate-400">({product.reviews || 0} reviews)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* General Info */}
                    <div className="bg-white rounded-xl border border-slate-200 p-6">
                        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                            <FiPackage /> Product Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-500 mb-1">Brand</label>
                                <p className="text-slate-900 font-medium">{product.brand}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-500 mb-1">Price</label>
                                <p className="text-slate-900 font-medium text-lg">₹{product.price.toFixed(2)}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-500 mb-1">Stock</label>
                                <p className={`font-medium ${product.stock < 10 ? 'text-red-600' : 'text-slate-900'
                                    }`}>
                                    {product.stock} units
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-500 mb-1">Categories</label>
                                <div className="flex flex-wrap gap-2">
                                    <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-md">
                                        {typeof product.mainCategory === 'object' && product.mainCategory !== null ? product.mainCategory.name : 'Main'}
                                    </span>
                                    {product.subCategory && (
                                        <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-md">
                                            {typeof product.subCategory === 'object' && product.subCategory !== null ? product.subCategory.name : 'Sub'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-medium text-slate-500 mb-2">Description</label>
                            <div className="prose prose-sm max-w-none text-slate-700 bg-slate-50 p-4 rounded-lg">
                                {product.description}
                            </div>
                        </div>

                        {product.tagCategories && product.tagCategories.length > 0 && (
                            <div className="mt-6">
                                <label className="block text-sm font-medium text-slate-500 mb-2">Tags</label>
                                <div className="flex flex-wrap gap-2">
                                    {product.tagCategories.map((tag: any) => (
                                        <span
                                            key={tag._id || tag}
                                            className="px-2 py-1 bg-secondary text-primary text-xs rounded-full border border-primary/20"
                                        >
                                            {typeof tag === 'object' && tag !== null ? tag.name : tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Variants */}
                    {variants.length > 0 && (
                        <div className="bg-white rounded-xl border border-slate-200 p-6">
                            <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                <FiLayers /> Variants
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-200">
                                            <th className="py-3 px-4 text-xs font-medium text-slate-500 uppercase">Name</th>
                                            <th className="py-3 px-4 text-xs font-medium text-slate-500 uppercase">SKU</th>
                                            <th className="py-3 px-4 text-xs font-medium text-slate-500 uppercase">Price</th>
                                            <th className="py-3 px-4 text-xs font-medium text-slate-500 uppercase">Stock</th>
                                            <th className="py-3 px-4 text-xs font-medium text-slate-500 uppercase">Attributes</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {variants.map((variant) => (
                                            <tr key={variant._id} className="hover:bg-slate-50">
                                                <td className="py-3 px-4 text-sm font-medium text-slate-900">
                                                    <div className="flex items-center gap-3">
                                                        {variant.image && (
                                                            <img
                                                                src={variant.image}
                                                                alt=""
                                                                className="w-8 h-8 rounded object-cover bg-slate-100"
                                                            />
                                                        )}
                                                        {variant.name}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-sm text-slate-600 font-mono">{variant.sku}</td>
                                                <td className="py-3 px-4 text-sm text-slate-900">₹{variant.price.toFixed(2)}</td>
                                                <td className="py-3 px-4 text-sm text-slate-600">{variant.stock}</td>
                                                <td className="py-3 px-4 text-sm text-slate-600">
                                                    <div className="flex flex-wrap gap-1">
                                                        {Object.entries(variant.specifications || {}).map(([key, value]) => (
                                                            <span key={key} className="px-1.5 py-0.5 bg-slate-100 rounded text-xs">
                                                                {key}: {String(value)}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
}
