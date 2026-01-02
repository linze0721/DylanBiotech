import { useState, useEffect } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiPercent, FiDollarSign } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../../utils/apiFetch';
import AdminPageHeader from '../../components/common/AdminPageHeader';
import AdminSearchInput from '../../components/common/AdminSearchInput';

interface Coupon {
    _id: string;
    code: string;
    type: 'PERCENTAGE' | 'FIXED_AMOUNT';
    value: number;
    startDate: string;
    endDate: string;
    usageLimit?: number;
    usedCount: number;
    isActive: boolean;
}

interface CouponsResponse {
    coupons: Coupon[];
    pages: number;
    total: number;
    page: number;
}

export default function Coupons() {
    const navigate = useNavigate();
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCoupons();
        }, 500);
        return () => clearTimeout(timer);
    }, [page, search]);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const queryParams = new URLSearchParams({
                page: page.toString(),
                limit: '10',
                ...(search && { search })
            });
            const data = await apiFetch<CouponsResponse>(`/coupons?${queryParams}`);
            setCoupons(data.coupons);
            setTotalPages(data.pages);
        } catch (error) {
            console.error('Failed to fetch coupons:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this coupon?')) {
            try {
                await apiFetch(`/coupons/${id}`, { method: 'DELETE' });
                fetchCoupons();
            } catch (error) {
                console.error('Failed to delete coupon:', error);
            }
        }
    };

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Coupons & Offers"
                description="Manage your coupons and promotional offers"
                action={
                    <button
                        onClick={() => navigate('/admin/coupons/new')}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent transition-colors font-medium"
                    >
                        <FiPlus className="text-lg" />
                        Create Coupon
                    </button>
                }
            />

            <div className="bg-surface rounded-xl border border-border-subtle shadow-sm p-4">
                <AdminSearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search coupons by code..."
                    sx={{ flex: 1 }}
                />
            </div>

            <div className="card-base overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-text-secondary">Loading coupons...</p>
                        </div>
                    </div>
                ) : coupons.length === 0 ? (
                    <div className="text-center py-12">
                        <FiPercent className="mx-auto text-4xl text-text-secondary mb-4 opacity-50" />
                        <h3 className="text-lg font-semibold text-text-primary mb-2">No coupons found</h3>
                        <p className="text-text-secondary mb-4">
                            Get started by creating your first coupon
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-surface-highlight border-b border-border-subtle">
                                    <tr>
                                        <th className="table-header">Code</th>
                                        <th className="table-header">Type</th>
                                        <th className="table-header">Value</th>
                                        <th className="table-header">Usage</th>
                                        <th className="table-header">Status</th>
                                        <th className="table-header">Validity</th>
                                        <th className="table-header text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-surface divide-y divide-border-subtle">
                                    {coupons.map((coupon) => (
                                        <tr key={coupon._id} className="hover:bg-surface-highlight transition-colors">
                                            <td className="table-cell">
                                                <code className="bg-surface-highlight px-2 py-1 rounded text-primary font-bold">
                                                    {coupon.code}
                                                </code>
                                            </td>
                                            <td className="table-cell">
                                                <span className="flex items-center gap-1.5 text-text-secondary">
                                                    {coupon.type === 'PERCENTAGE' ? <FiPercent /> : <FiDollarSign />}
                                                    {coupon.type === 'PERCENTAGE' ? 'Percentage' : 'Fixed Amount'}
                                                </span>
                                            </td>
                                            <td className="table-cell">
                                                <span className="font-medium text-text-primary">
                                                    {coupon.type === 'PERCENTAGE' ? `${coupon.value}%` : `$${coupon.value}`}
                                                </span>
                                            </td>
                                            <td className="table-cell">
                                                <span className="text-text-secondary">
                                                    {coupon.usedCount} / {coupon.usageLimit || '∞'}
                                                </span>
                                            </td>
                                            <td className="table-cell">
                                                <span className={`badge ${coupon.isActive ? 'badge-success' : 'badge-error'}`}>
                                                    {coupon.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="table-cell">
                                                <div className="text-sm text-text-secondary">
                                                    <div className="whitespace-nowrap">From: {new Date(coupon.startDate).toLocaleDateString()}</div>
                                                    <div className="whitespace-nowrap">To: {new Date(coupon.endDate).toLocaleDateString()}</div>
                                                </div>
                                            </td>
                                            <td className="table-cell text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => navigate(`/admin/coupons/${coupon._id}`)}
                                                        className="btn-icon-ghost"
                                                        title="Edit"
                                                    >
                                                        <FiEdit2 className="text-lg" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(coupon._id)}
                                                        className="p-2 text-red-500 hover:text-red-400 hover:bg-red-50/10 rounded-lg transition-colors"
                                                        title="Delete"
                                                    >
                                                        <FiTrash2 className="text-lg" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {totalPages > 1 && (
                            <div className="px-6 py-4 border-t border-border-subtle flex items-center justify-center">
                                <div className="flex items-center gap-2">
                                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                                        <button
                                            key={pageNum}
                                            onClick={() => setPage(pageNum)}
                                            className={`px-3 py-1 text-sm rounded-lg transition-colors ${page === pageNum
                                                ? 'bg-primary text-white'
                                                : 'text-text-secondary hover:bg-surface-highlight'
                                                }`}
                                        >
                                            {pageNum}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
