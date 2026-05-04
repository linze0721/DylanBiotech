import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
    FiUpload,
    FiDownload,
    FiCheck,
    FiX,
    FiAlertCircle,
    FiArrowLeft,
    FiInfo,
} from 'react-icons/fi';
import { Button } from '@dylan/ui';
import AdminPageHeader from '../../components/common/AdminPageHeader';
import { createProduct } from '../../services/productApi';
import { listCategories } from '../../services/categoryApi';

interface CSVRow {
    name: string;
    brand: string;
    description: string;
    price: string;
    originalPrice: string;
    discountPercentage: string;
    stock: string;
    category: string;
    image: string;
    isActive: string;
    [key: string]: string;
}

interface ParsedProduct {
    row: number;
    data: CSVRow;
    errors: string[];
    valid: boolean;
    categoryMap?: string; // Resolved category ID
}

const REQUIRED_COLUMNS = ['name', 'brand', 'description', 'price', 'stock', 'category'];
const OPTIONAL_COLUMNS = ['originalPrice', 'discountPercentage', 'image', 'isActive', 'costPrice'];

export default function BulkImport() {
    const navigate = useNavigate();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [file, setFile] = useState<File | null>(null);
    const [parsedProducts, setParsedProducts] = useState<ParsedProduct[]>([]);
    const [importing, setImporting] = useState(false);
    const [importProgress, setImportProgress] = useState(0);
    const [importResults, setImportResults] = useState<{ success: number; failed: number; errors: string[] } | null>(null);
    const [parseError, setParseError] = useState<string | null>(null);
    const [categoryMap, setCategoryMap] = useState<Map<string, string>>(new Map());

    const parseCSV = (text: string): CSVRow[] => {
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length < 2) throw new Error('CSV must have header row and at least one data row');

        const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));

        // Validate required columns
        const missingColumns = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
        if (missingColumns.length > 0) {
            throw new Error(`Missing required columns: ${missingColumns.join(', ')}`);
        }

        return lines.slice(1).map(line => {
            const values = line.split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
            const row: CSVRow = {} as CSVRow;
            headers.forEach((header, index) => {
                row[header] = values[index] || '';
            });
            return row;
        });
    };

    const loadCategories = async () => {
        if (categoryMap.size > 0) return; // Already loaded
        try {
            const categories = await listCategories();
            const map = new Map<string, string>();
            categories.forEach((cat: any) => {
                // Map by name (case-insensitive)
                map.set(cat.name.toLowerCase(), cat._id);
                // Also map by slug if available
                if (cat.slug) {
                    map.set(cat.slug.toLowerCase(), cat._id);
                }
            });
            setCategoryMap(map);
        } catch (error) {
            console.error('Failed to load categories:', error);
            toast.error('Failed to load categories. Please try again.');
        }
    };

    const validateProduct = (data: CSVRow, rowIndex: number): ParsedProduct => {
        const errors: string[] = [];

        if (!data.name?.trim()) errors.push('Name is required');
        if (!data.brand?.trim()) errors.push('Brand is required');
        if (!data.price || isNaN(parseFloat(data.price))) errors.push('Valid price is required');
        if (!data.stock || isNaN(parseInt(data.stock))) errors.push('Valid stock is required');
        if (!data.category?.trim()) errors.push('Category is required');

        const resolvedCategoryId = categoryMap.get(data.category.toLowerCase().trim());
        if (!resolvedCategoryId && data.category?.trim()) {
            errors.push(`Category "${data.category}" not found`);
        }

        return {
            row: rowIndex + 2, // +2 for header and 0-index
            data,
            errors,
            valid: errors.length === 0,
            categoryMap: resolvedCategoryId,
        };
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        if (!selectedFile.name.endsWith('.csv')) {
            setParseError('Please select a CSV file');
            return;
        }

        setFile(selectedFile);
        setParseError(null);
        setImportResults(null);

        // Load categories first
        await loadCategories();

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const text = event.target?.result as string;
                const rows = parseCSV(text);
                const validated = rows.map((row, index) => validateProduct(row, index));
                setParsedProducts(validated);
            } catch (err) {
                setParseError(err instanceof Error ? err.message : 'Failed to parse CSV');
                setParsedProducts([]);
            }
        };
        reader.readAsText(selectedFile);
    };

    const handleImport = async () => {
        const validProducts = parsedProducts.filter(p => p.valid);
        if (validProducts.length === 0) {
            toast.error('No valid products to import');
            return;
        }

        setImporting(true);
        setImportProgress(0);
        let success = 0;
        let failed = 0;
        const errorMessages: string[] = [];

        for (let i = 0; i < validProducts.length; i++) {
            const product = validProducts[i];
            try {
                const productData = {
                    name: product.data.name,
                    brand: product.data.brand,
                    description: product.data.description,
                    price: parseFloat(product.data.price),
                    costPrice: product.data.costPrice ? parseFloat(product.data.costPrice) : undefined,
                    originalPrice: product.data.originalPrice ? parseFloat(product.data.originalPrice) : undefined,
                    discountPercentage: product.data.discountPercentage ? parseFloat(product.data.discountPercentage) : undefined,
                    mainCategory: product.categoryMap!,
                    stock: parseInt(product.data.stock),
                    image: product.data.image || '',
                    isActive: product.data.isActive?.toLowerCase() === 'true',
                };

                await createProduct(productData);
                success++;
            } catch (error: any) {
                failed++;
                errorMessages.push(`Row ${product.row}: ${error.message || 'Failed to create product'}`);
            }
            setImportProgress(Math.round(((i + 1) / validProducts.length) * 100));
        }

        setImporting(false);
        setImportResults({ success, failed, errors: errorMessages });
        
        if (success > 0) {
            toast.success(`Successfully imported ${success} product(s)`);
        }
        if (failed > 0) {
            toast.error(`Failed to import ${failed} product(s)`);
        }
    };

    const downloadTemplate = () => {
        const headers = [...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS];
        const sampleRow = [
            'Sample Product Name',
            'Brand Name',
            'Product description here',
            '999',
            '100',
            'Category Name',
            '1299',
            '20',
            'https://example.com/image.jpg',
            'true',
            '500',
        ];

        const csv = [headers.join(','), sampleRow.join(',')].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'product_import_template.csv';
        a.click();
        URL.revokeObjectURL(url);
    };

    const validCount = parsedProducts.filter(p => p.valid).length;
    const invalidCount = parsedProducts.filter(p => !p.valid).length;

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Bulk Import Products"
                description="Upload a CSV file to import multiple products at once"
                action={
                    <Button
                        variant="ghost"
                        onClick={() => navigate('/admin/products')}
                        leftIcon={<FiArrowLeft />}
                        className="border border-border-subtle hover:bg-surface-highlight"
                    >
                        Back to Products
                    </Button>
                }
            />

            {/* Instructions Card */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                    <FiInfo className="text-blue-600 text-xl flex-shrink-0 mt-0.5" />
                    <div>
                        <h3 className="font-semibold text-blue-900 mb-2">CSV Format Requirements</h3>
                        <div className="text-sm text-blue-800 space-y-1">
                            <p><strong>Required columns:</strong> {REQUIRED_COLUMNS.join(', ')}</p>
                            <p><strong>Optional columns:</strong> {OPTIONAL_COLUMNS.join(', ')}</p>
                            <p>First row must be column headers. Each subsequent row is one product.</p>
                        </div>
                        <Button
                            variant="ghost"
                            onClick={downloadTemplate}
                            leftIcon={<FiDownload />}
                            className="mt-3 text-blue-700 hover:text-blue-900 bg-transparent hover:bg-transparent px-0"
                        >
                            Download Template CSV
                        </Button>
                    </div>
                </div>
            </div>

            {/* Upload Area */}
            <div className="bg-surface rounded-xl border border-border-subtle p-6">
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-all"
                >
                    <FiUpload className="mx-auto text-4xl text-slate-400 mb-4" />
                    <p className="text-lg font-medium text-text-primary mb-2">
                        {file ? file.name : 'Click to upload CSV file'}
                    </p>
                    <p className="text-sm text-text-secondary">
                        or drag and drop your file here
                    </p>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".csv"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </div>

                {parseError && (
                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                        <FiAlertCircle className="text-red-600 text-xl" />
                        <p className="text-red-700">{parseError}</p>
                    </div>
                )}
            </div>

            {/* Preview Table */}
            {parsedProducts.length > 0 && (
                <div className="bg-surface rounded-xl border border-border-subtle overflow-hidden">
                    <div className="p-4 border-b border-border-subtle flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <h3 className="font-semibold text-text-primary">Preview</h3>
                            <span className="px-2 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                                {validCount} valid
                            </span>
                            {invalidCount > 0 && (
                                <span className="px-2 py-1 bg-red-100 text-red-700 text-sm rounded-full">
                                    {invalidCount} with errors
                                </span>
                            )}
                        </div>
                        <Button
                            onClick={handleImport}
                            disabled={importing || validCount === 0}
                            isLoading={importing}
                            leftIcon={!importing ? <FiUpload /> : undefined}
                        >
                            {importing ? `Importing... ${importProgress}%` : `Import ${validCount} Products`}
                        </Button>
                    </div>

                    <div className="overflow-x-auto max-h-96">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 sticky top-0">
                                <tr>
                                    <th className="text-left p-3 font-medium">Row</th>
                                    <th className="text-left p-3 font-medium">Status</th>
                                    <th className="text-left p-3 font-medium">Name</th>
                                    <th className="text-left p-3 font-medium">Brand</th>
                                    <th className="text-left p-3 font-medium">Price</th>
                                    <th className="text-left p-3 font-medium">Stock</th>
                                    <th className="text-left p-3 font-medium">Category</th>
                                    <th className="text-left p-3 font-medium">Errors</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {parsedProducts.slice(0, 50).map((product, index) => (
                                    <tr key={index} className={product.valid ? '' : 'bg-red-50'}>
                                        <td className="p-3">{product.row}</td>
                                        <td className="p-3">
                                            {product.valid ? (
                                                <FiCheck className="text-green-600" />
                                            ) : (
                                                <FiX className="text-red-600" />
                                            )}
                                        </td>
                                        <td className="p-3 max-w-[200px] truncate">{product.data.name}</td>
                                        <td className="p-3">{product.data.brand}</td>
                                        <td className="p-3">₹{product.data.price}</td>
                                        <td className="p-3">{product.data.stock}</td>
                                        <td className="p-3">{product.data.category}</td>
                                        <td className="p-3 text-red-600 text-xs">
                                            {product.errors.join(', ')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {parsedProducts.length > 50 && (
                            <p className="p-3 text-center text-text-secondary text-sm">
                                Showing first 50 of {parsedProducts.length} products
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Import Results */}
            {importResults && (
                <div className="bg-surface rounded-xl border border-border-subtle p-6">
                    <h3 className="font-semibold text-text-primary mb-4">Import Complete</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                            <p className="text-3xl font-bold text-green-600">{importResults.success}</p>
                            <p className="text-sm text-green-700">Successfully imported</p>
                        </div>
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                            <p className="text-3xl font-bold text-red-600">{importResults.failed}</p>
                            <p className="text-sm text-red-700">Failed to import</p>
                        </div>
                    </div>
                    {importResults.errors.length > 0 && (
                        <div className="mt-4 max-h-40 overflow-y-auto">
                            <p className="text-sm font-medium text-text-secondary mb-2">Error Details:</p>
                            <ul className="text-xs text-red-600 space-y-1">
                                {importResults.errors.slice(0, 10).map((err, idx) => (
                                    <li key={idx}>{err}</li>
                                ))}
                                {importResults.errors.length > 10 && (
                                    <li className="text-gray-500">...and {importResults.errors.length - 10} more errors</li>
                                )}
                            </ul>
                        </div>
                    )}
                    <Button
                        onClick={() => navigate('/admin/products')}
                        className="mt-4 w-full px-4 py-2"
                    >
                        View All Products
                    </Button>
                </div>
            )}
        </div>
    );
}
