import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
    FiCheckCircle,
    FiXCircle,
    FiTrash2,
    FiStar,
    FiMessageSquare,
} from 'react-icons/fi';
import { DataTable, Button, type DataTableColumn } from '@dylan/ui';
import { apiFetch } from '../utils/apiFetch';
import AdminPageHeader from '../components/common/AdminPageHeader';

interface Review {
    _id: string;
    user: {
        _id: string;
        name: string;
        email: string;
    };
    product: {
        _id: string;
        name: string;
        image: string;
    };
    rating: number;
    comment: string;
    status: 'Pending' | 'Approved' | 'Rejected';
    isVerifiedPurchase: boolean;
    createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
    Approved: 'badge-success',
    Rejected: 'badge-error',
    Pending: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
};

const Reviews = () => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize] = useState(20);
    const [total, setTotal] = useState(0);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const res: any = await apiFetch(`/reviews/admin/all?page=${page}&limit=${pageSize}`);
            if (res.data) {
                setReviews(res.data.reviews || []);
                setTotal(res.data.total || 0);
            }
        } catch (error) {
            console.error("Failed to fetch reviews", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, [page, pageSize]);

    const handleStatusChange = async (id: string, newStatus: 'Approved' | 'Rejected') => {
        if (!window.confirm(`Are you sure you want to mark this review as ${newStatus}?`)) return;

        try {
            await apiFetch(`/reviews/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            fetchReviews();
            toast.success(`Review ${newStatus.toLowerCase()} successfully`);
        } catch (error) {
            console.error("Failed to update status", error);
            toast.error("Failed to update status");
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this review permanently?")) return;

        try {
            await apiFetch(`/reviews/${id}`, { method: 'DELETE' });
            fetchReviews();
            toast.success("Review deleted successfully");
        } catch (error) {
            console.error("Failed to delete", error);
            toast.error("Failed to delete review");
        }
    };

    const totalPages = Math.ceil(total / pageSize);

    const columns: DataTableColumn<Review>[] = [
        {
            key: 'product',
            label: 'Product',
            render: (review) => (
                <div className="flex items-center gap-3">
                    {review.product?.image && (
                        <img
                            src={review.product.image}
                            alt={review.product?.name}
                            className="w-10 h-10 rounded-lg object-cover border border-border-subtle"
                        />
                    )}
                    <span className="text-sm font-medium text-text-primary truncate max-w-[200px]">
                        {review.product?.name}
                    </span>
                </div>
            ),
        },
        {
            key: 'user',
            label: 'User',
            render: (review) => (
                <div>
                    <div className="text-sm font-medium text-text-primary">{review.user?.name}</div>
                    <div className="text-xs text-text-secondary">{review.user?.email}</div>
                </div>
            ),
        },
        {
            key: 'rating',
            label: 'Rating',
            render: (review) => (
                <div>
                    <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <FiStar
                                key={star}
                                className={`text-sm ${star <= review.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                                style={{ fill: star <= review.rating ? '#eab308' : 'none' }}
                            />
                        ))}
                        <span className="text-xs text-text-secondary ml-1">({review.rating})</span>
                    </div>
                    {review.isVerifiedPurchase && (
                        <span className="text-[10px] text-green-600 font-medium">Verified Purchase</span>
                    )}
                </div>
            ),
        },
        {
            key: 'comment',
            label: 'Comment',
            render: (review) => (
                <p className="text-sm text-text-secondary truncate max-w-[250px]" title={review.comment}>
                    {review.comment}
                </p>
            ),
        },
        {
            key: 'status',
            label: 'Status',
            render: (review) => (
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[review.status] || 'bg-gray-100 text-gray-800'}`}>
                    {review.status}
                </span>
            ),
        },
        {
            key: 'createdAt',
            label: 'Date',
            render: (review) => (
                <span className="text-sm text-text-secondary whitespace-nowrap">
                    {new Date(review.createdAt).toLocaleDateString()}
                </span>
            ),
        },
        {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (review) => (
                <div className="flex items-center justify-end gap-1">
                    {review.status === 'Pending' && (
                        <>
                            <Button
                                variant="ghost"
                                onClick={() => handleStatusChange(review._id, 'Approved')}
                                className="p-1.5 text-green-600 hover:text-green-700 hover:bg-green-50"
                                title="Approve"
                            >
                                <FiCheckCircle className="text-lg" />
                            </Button>
                            <Button
                                variant="ghost"
                                onClick={() => handleStatusChange(review._id, 'Rejected')}
                                className="p-1.5 text-red-500 hover:text-red-600 hover:bg-red-50"
                                title="Reject"
                            >
                                <FiXCircle className="text-lg" />
                            </Button>
                        </>
                    )}
                    <Button
                        variant="ghost"
                        onClick={() => handleDelete(review._id)}
                        className="p-1.5 text-red-500 hover:text-red-600 hover:bg-red-50"
                        title="Delete"
                    >
                        <FiTrash2 className="text-lg" />
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Reviews Management"
                description="Moderate and manage customer product reviews"
            />

            <DataTable<Review>
                columns={columns}
                data={reviews}
                rowKey={(review) => review._id}
                loading={loading}
                loadingMessage="Loading reviews..."
                emptyIcon={<FiMessageSquare />}
                emptyTitle="No reviews found"
                emptyMessage="No customer reviews to display."
                pagination={totalPages > 1 ? {
                    page,
                    totalPages,
                    total,
                    limit: pageSize,
                    onPageChange: setPage,
                    itemLabel: 'reviews',
                } : undefined}
            />
        </div>
    );
};

export default Reviews;
