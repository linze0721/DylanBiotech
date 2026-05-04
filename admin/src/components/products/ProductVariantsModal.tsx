import { useEffect, useState } from 'react';
import { FiX, FiLayers, FiAlertCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { Button, DataTable, ActionButton } from '@dylan/ui';
import { apiFetch } from '../../utils/apiFetch';

interface Variant {
    _id: string;
    product: string;
    name: string;
    sku: string;
    price: number;
    stock: number;
    specifications: Record<string, string>;
    isActive: boolean;
}

interface ProductVariantsModalProps {
    productId: string;
    productName: string;
    onClose: () => void;
    onViewHistory: (variantId: string, variantName: string) => void;
}

export default function ProductVariantsModal({ productId, productName, onClose, onViewHistory }: ProductVariantsModalProps) {
    const [variants, setVariants] = useState<Variant[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchVariants() {
            try {
                const res: any = await apiFetch(`/products/${productId}/variants`);
                const fetchedVariants = res.variants || res.data?.variants || [];
                setVariants(fetchedVariants);
            } catch (error) {
                console.error('Failed to load variants', error);
                toast.error('Failed to load variants');
                setVariants([]);
            } finally {
                setLoading(false);
            }
        }
        fetchVariants();
    }, [productId]);

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 animate-in fade-in duration-200" onClick={(e) => { e.stopPropagation(); onClose(); }}>
            <div className="bg-surface rounded-xl shadow-xl w-full max-w-4xl max-h-[85vh] flex flex-col translate-y-0 scale-100" onClick={e => e.stopPropagation()}>
                <div className="p-6 border-b border-border-subtle flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 text-primary rounded-lg">
                            <FiLayers className="text-xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-text-primary">Variants</h3>
                            <p className="text-sm text-text-secondary">For {productName}</p>
                        </div>
                    </div>
                    <Button variant="ghost" onClick={e => { e.stopPropagation(); onClose(); }} className="p-2 text-text-secondary hover:text-text-primary hover:bg-surface-highlight">
                        <FiX className="text-xl" />
                    </Button>
                </div>

                <div className="overflow-y-auto flex-1 p-6 bg-surface-muted/30">
                    <DataTable
                        columns={[
                            {
                                key: 'name',
                                label: 'Name',
                                render: (v: Variant) => <span className="font-medium text-text-primary">{v.name}</span>
                            },
                            {
                                key: 'sku',
                                label: 'SKU',
                                render: (v: Variant) => <span className="font-mono text-xs text-text-secondary bg-surface-highlight px-2 py-1 rounded">{v.sku}</span>
                            },
                            {
                                key: 'price',
                                label: 'Price',
                                render: (v: Variant) => `₹${v.price}`
                            },
                            {
                                key: 'stock',
                                label: 'Stock',
                                render: (v: Variant) => (
                                    <span className={`font-medium ${v.stock <= 5 ? 'text-red-500' : 'text-emerald-500'}`}>
                                        {v.stock}
                                    </span>
                                )
                            },
                            {
                                key: 'attributes',
                                label: 'Attributes',
                                render: (v: Variant) => (
                                    <div className="flex flex-wrap gap-1">
                                        {Object.entries(v.specifications || {}).map(([key, value]) => (
                                            <span key={key} className="text-[10px] bg-surface-highlight text-text-secondary px-1.5 py-0.5 rounded border border-border-subtle">
                                                <span className="font-medium">{key}:</span> {value}
                                            </span>
                                        ))}
                                    </div>
                                )
                            },
                            {
                                key: 'actions',
                                label: 'Actions',
                                align: 'right' as const,
                                render: (v: Variant) => (
                                    <div className="flex items-center justify-end">
                                        <ActionButton
                                            action="history"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onViewHistory(v.sku, `${productName} - ${v.name}`);
                                            }}
                                            title="View Stock History"
                                        />
                                    </div>
                                )
                            }
                        ]}
                        data={variants}
                        rowKey={(v) => v._id}
                        loading={loading}
                        loadingMessage="Loading variants..."
                        emptyIcon={<FiAlertCircle />}
                        emptyTitle="No variants found"
                        emptyMessage="This product does not have any variants configured."
                    />
                </div>
            </div>
        </div>
    );
}
