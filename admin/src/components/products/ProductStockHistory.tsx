import { useEffect, useState } from 'react';
import { FiClock, FiX, FiArrowUp, FiArrowDown, FiActivity } from 'react-icons/fi';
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
    onClose: () => void;
}

export default function ProductStockHistory({ productId, productName, onClose }: ProductStockHistoryProps) {
    const [logs, setLogs] = useState<InventoryLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchHistory() {
            try {
                const data = await apiFetch<{ success: boolean; logs: InventoryLog[] }>(`/inventory/${productId}/history`);
                setLogs(data.logs);
            } catch (error) {
                console.error('Failed to load history', error);
            } finally {
                setLoading(false);
            }
        }
        fetchHistory();
    }, [productId]);

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                            <FiClock className="text-xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Stock History</h3>
                            <p className="text-sm text-gray-500">For {productName}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <FiX className="text-xl text-gray-400 hover:text-gray-600" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <FiActivity className="mx-auto text-4xl mb-4 opacity-30" />
                            <p>No history found for this product.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {logs.map((log) => (
                                <div key={log._id} className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 border border-gray-100">
                                    <div className={`mt-1 p-1.5 rounded-full ${log.changeAmount > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                        {log.changeAmount > 0 ? <FiArrowUp /> : <FiArrowDown />}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium text-gray-900">{log.reason}</p>
                                                <p className="text-sm text-gray-500">
                                                    Changed by {log.adminId?.name || 'System'}
                                                </p>
                                            </div>
                                            <span className="text-xs text-gray-400 whitespace-nowrap">
                                                {new Date(log.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="mt-2 flex items-center gap-4 text-sm">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-gray-400 uppercase">Was</span>
                                                <span className="font-medium text-gray-700">{log.previousStock}</span>
                                            </div>
                                            <div className="text-gray-300">→</div>
                                            <div className="flex flex-col">
                                                <span className="text-xs text-gray-400 uppercase">Became</span>
                                                <span className="font-medium text-gray-900">{log.newStock}</span>
                                            </div>
                                            <div className="ml-auto font-mono font-medium">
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
