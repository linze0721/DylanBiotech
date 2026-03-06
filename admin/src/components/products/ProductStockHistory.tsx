import { useEffect, useState } from 'react';
import { FiClock, FiX, FiArrowUp, FiArrowDown, FiActivity } from 'react-icons/fi';
import { Button } from '@dylan/ui';
import { apiFetch } from '../../utils/apiFetch';

interface InventoryLog {
    _id: string;
    previousStock: number;
    newStock: number;
    changeAmount: number;
    reason: string;
    adminId?: { name: string; email: string };
    createdAt: string;
}

interface ProductStockHistoryProps {
    productId: string;
    productName: string;
    variantSku?: string;
    onClose: () => void;
}

export default function ProductStockHistory({ productId, productName, variantSku, onClose }: ProductStockHistoryProps) {
    const [logs, setLogs] = useState<InventoryLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchHistory() {
            try {
                const res: any = await apiFetch(`/inventory/${productId}/history`);
                let fetchedLogs = res.logs || res.data?.logs || (Array.isArray(res.data) ? res.data : []) || [];

                // If viewing a specific variant, filter ONLY the logs for that SKU
                if (variantSku) {
                    fetchedLogs = fetchedLogs.filter((log: any) => log.variantSku === variantSku);
                }
                // If viewing the MAIN product, maybe we only want logs WITHOUT a variantSku, 
                // but let's just show what we have. Typically if variantSku is provided, we filter.
                else {
                    fetchedLogs = fetchedLogs.filter((log: any) => !log.variantSku);
                }

                setLogs(fetchedLogs);
            } catch (error) {
                console.error('Failed to load history', error);
                setLogs([]);
            } finally {
                setLoading(false);
            }
        }
        fetchHistory();
    }, [productId, variantSku]);

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[70] p-4">
            <div className="bg-surface rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="p-6 border-b border-border-subtle flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 text-primary rounded-lg">
                            <FiClock className="text-xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-text-primary">Stock History</h3>
                            <p className="text-sm text-text-secondary">For {productName}</p>
                        </div>
                    </div>
                    <Button variant="ghost" onClick={onClose} className="p-2 text-text-secondary hover:text-text-primary hover:bg-surface-highlight">
                        <FiX className="text-xl" />
                    </Button>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                        </div>
                    ) : (!logs || logs.length === 0) ? (
                        <div className="text-center py-12 text-text-secondary">
                            <FiActivity className="mx-auto text-4xl mb-4 opacity-30" />
                            <p>No history found for this product.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {logs.map((log) => (
                                <div key={log._id} className="flex items-start gap-4 p-4 rounded-lg bg-surface-muted/30 border border-border-subtle">
                                    <div className={`mt-1 p-1.5 rounded-full ${log.changeAmount > 0 ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'}`}>
                                        {log.changeAmount > 0 ? <FiArrowUp /> : <FiArrowDown />}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium text-text-primary">{log.reason}</p>
                                                <p className="text-sm text-text-secondary">
                                                    Changed by {log.adminId?.name || 'System'}
                                                </p>
                                            </div>
                                            <span className="text-xs text-text-secondary whitespace-nowrap">
                                                {new Date(log.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="mt-2 flex items-center gap-4 text-sm">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-text-secondary uppercase">Was</span>
                                                <span className="font-medium text-text-primary">{log.previousStock}</span>
                                            </div>
                                            <div className="text-text-secondary opacity-50">→</div>
                                            <div className="flex flex-col">
                                                <span className="text-xs text-text-secondary uppercase">Became</span>
                                                <span className="font-medium text-text-primary">{log.newStock}</span>
                                            </div>
                                            <div className="ml-auto font-mono font-medium text-text-primary">
                                                {log.changeAmount > 0 ? '+' : ''}{log.changeAmount}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
