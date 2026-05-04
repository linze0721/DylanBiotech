import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2, FiPercent, FiCheckSquare, FiSquare } from 'react-icons/fi';
import { BiRupee } from 'react-icons/bi';
import { useNavigate } from 'react-router-dom';
import { DataTable, Button, ActionButton, type DataTableColumn } from '@dylan/ui';
import { listCoupons, deleteCoupon, bulkDeleteCoupons, type Coupon } from '../../services/couponApi';
import AdminPageHeader from '../../components/common/AdminPageHeader';
import AdminSearchInput from '../../components/common/AdminSearchInput';

export default function Coupons() {
    const navigate = useNavigate();
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [search, setSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isBulkLoading, setIsBulkLoading] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCoupons();
        }, 500);
        return () => clearTimeout(timer);
    }, [page, search]);

    // Reset selection when data changes
    useEffect(() => {
        setSelectedIds([]);
    }, [coupons]);

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const data = await listCoupons(page, 10, search);
            setCoupons(data.coupons);
            setTotalPages(data.pages);
            setTotal(data.coupons.length * data.pages); // Approximate total
        } catch (error) {
            console.error('Failed to fetch coupons:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this coupon?')) {
            try {
                await deleteCoupon(id);
                toast.success('Coupon deleted successfully');
                fetchCoupons();
            } catch (error) {
                console.error('Failed to delete coupon:', error);
                toast.error('Failed to delete coupon');
            }
        }
    };

    const handleSelectCoupon = (id: string, selected: boolean) => {
        if (selected) {
            setSelectedIds((prev) => [...prev, id]);
        } else {
            setSelectedIds((prev) => prev.filter((selectedId) => selectedId !== id));
        }
    };

    const handleSelectAll = (selected: boolean) => {
        if (selected) {
            setSelectedIds(coupons.map((c) => c._id));
        } else {
            setSelectedIds([]);
        }
    };

    const handleBulkDelete = async () => {
        if (!selectedIds.length) return;
        if (window.confirm(`Are you sure you want to delete ${selectedIds.length} coupons?`)) {
            setIsBulkLoading(true);
            try {
                await bulkDeleteCoupons(selectedIds);
                toast.success(`${selectedIds.length} coupons deleted`);
                setSelectedIds([]);
                fetchCoupons();
            } catch (err: any) {
                console.error('Failed to delete coupons:', err);
                toast.error(err.message || 'Failed to delete coupons');
            } finally {
                setIsBulkLoading(false);
            }
        }
    };

    const columns: DataTableColumn<Coupon>[] = [
        {
            key: 'select',
            label: (
                <Button
                    variant="ghost"
                    onClick={(e) => { e.stopPropagation(); handleSelectAll(selectedIds.length !== coupons.length || coupons.length === 0); }}
                    className="text-text-secondary hover:text-primary min-h-0 h-auto p-1"
                    title="Select All on page"
                >
                    {coupons.length > 0 && selectedIds.length === coupons.length ? (
                        <FiCheckSquare className="text-xl text-primary" />
                    ) : (
                        <FiSquare className="text-xl" />
                    )}
                </Button>
            ),
            align: 'center',
            headerClassName: 'w-12',
            render: (coupon) => (
                <Button
                    variant="ghost"
                    onClick={(e) => { e.stopPropagation(); handleSelectCoupon(coupon._id, !selectedIds.includes(coupon._id)); }}
                    className="text-text-secondary hover:text-primary min-h-0 h-auto p-1"
                >
                    {selectedIds.includes(coupon._id) ? (
                        <FiCheckSquare className="text-xl text-primary" />
                    ) : (
                        <FiSquare className="text-xl" />
                    )}
                </Button>
            ),
        },
        {
            key: 'code',
            label: 'Code',
            render: (coupon) => (
                <code className="bg-surface-highlight px-2 py-1 rounded text-primary font-bold">
                    {coupon.code}
                </code>
            ),
        },
        {
            key: 'type',
            label: 'Type',
            render: (coupon) => (
                <span className="flex items-center gap-1.5 text-text-secondary">
                    {coupon.type === 'PERCENTAGE' ? <FiPercent /> : <BiRupee />}
                    {coupon.type === 'PERCENTAGE' ? 'Percentage' : 'Fixed Amount'}
                </span>
            ),
        },
        {
            key: 'value',
            label: 'Value',
            render: (coupon) => (
                <span className="font-medium text-text-primary">
                    {coupon.type === 'PERCENTAGE' ? `${coupon.value}%` : `₹${coupon.value}`}
                </span>
            ),
        },
        {
            key: 'usage',
            label: 'Usage',
            render: (coupon) => (
                <span className="text-text-secondary">
                    {coupon.usedCount} / {coupon.usageLimit || '∞'}
                </span>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            render: (coupon) => {
                const now = new Date();
                const startDate = new Date(coupon.startDate);
                const endDate = new Date(coupon.endDate);

                let statusText = 'Active';
                let badgeClass = 'badge-success';

                if (!coupon.isActive) {
                    statusText = 'Inactive';
                    badgeClass = 'badge-error';
                } else if (now > endDate) {
                    statusText = 'Expired';
                    badgeClass = 'badge-error';
                } else if (now < startDate) {
                    statusText = 'Scheduled';
                    badgeClass = 'bg-blue-100 text-blue-800 border-blue-200';
                } else if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
                    statusText = 'Exhausted';
                    badgeClass = 'bg-orange-100 text-orange-800 border-orange-200';
                }

                return (
                    <span className={`badge ${badgeClass}`}>
                        {statusText}
                    </span>
                );
            },
        },
        {
            key: 'validity',
            label: 'Validity',
            render: (coupon) => (
                <div className="text-sm text-text-secondary">
                    <div className="whitespace-nowrap">From: {new Date(coupon.startDate).toLocaleDateString('en-GB')}</div>
                    <div className="whitespace-nowrap">To: {new Date(coupon.endDate).toLocaleDateString('en-GB')}</div>
                </div>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (coupon) => (
                <div className="flex items-center justify-end gap-2">
                    <ActionButton
                        action="edit"
                        onClick={() => navigate(`/admin/coupons/${coupon._id}`)}
                    />
                    <ActionButton
                        action="delete"
                        onClick={() => handleDelete(coupon._id)}
                    />
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Coupons & Offers"
                description="Manage your coupons and promotional offers"
                action={
                    <Button
                        onClick={() => navigate('/admin/coupons/new')}
                        leftIcon={<FiPlus className="text-lg" />}
                    >
                        Create Coupon
                    </Button>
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

            {/* Bulk Actions */}
            {selectedIds.length > 0 && (
                <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 flex items-center justify-between animate-in fade-in slide-in-from-top-4">
                    <span className="text-primary font-medium">
                        {selectedIds.length} coupon{selectedIds.length !== 1 ? 's' : ''} selected
                    </span>
                    <Button
                        variant="danger"
                        onClick={handleBulkDelete}
                        disabled={isBulkLoading}
                        isLoading={isBulkLoading}
                        leftIcon={!isBulkLoading ? <FiTrash2 className="text-lg" /> : undefined}
                    >
                        Delete Selected
                    </Button>
                </div>
            )}

            <DataTable<Coupon>
                columns={columns}
                data={coupons}
                rowKey={(coupon) => coupon._id}
                loading={loading}
                loadingMessage="Loading coupons..."
                emptyIcon={<FiPercent />}
                emptyTitle="No coupons found"
                emptyMessage="Get started by creating your first coupon"
                pagination={totalPages > 1 ? {
                    page,
                    totalPages,
                    total,
                    limit: 10,
                    onPageChange: setPage,
                    itemLabel: 'coupons',
                } : undefined}
            />
        </div>
    );
}
