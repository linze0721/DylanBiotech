import { useEffect, useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    Chip,
    IconButton,
    Rating,
    Tooltip,
    Stack
} from '@mui/material';
import { DataGrid, type GridColDef, type GridRenderCellParams, type GridPaginationModel } from '@mui/x-data-grid';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import DeleteIcon from '@mui/icons-material/Delete';
import { apiFetch } from '../utils/apiFetch';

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

const Reviews = () => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(false);
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(20);
    const [total, setTotal] = useState(0);

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const res = await apiFetch(`/reviews/admin/all?page=${page + 1}&limit=${pageSize}`);
            const data = await (res as any).json();
            setReviews(data.reviews);
            setTotal(data.total);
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
        } catch (error) {
            console.error("Failed to update status", error);
            alert("Failed to update status");
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this review permanently?")) return;

        try {
            await apiFetch(`/reviews/${id}`, { method: 'DELETE' });
            fetchReviews();
        } catch (error) {
            console.error("Failed to delete", error);
            alert("Failed to delete review");
        }
    };

    const columns: GridColDef[] = [
        {
            field: 'product',
            headerName: 'Product',
            flex: 1.5,
            renderCell: (params: GridRenderCellParams) => (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {params.value?.image && (
                        <Box component="img" src={params.value.image} sx={{ width: 40, height: 40, borderRadius: 1, objectFit: 'cover' }} />
                    )}
                    <Box>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>{params.value?.name}</Typography>
                    </Box>
                </Box>
            )
        },
        {
            field: 'user',
            headerName: 'User',
            flex: 1,
            renderCell: (params: GridRenderCellParams) => (
                <Box>
                    <Typography variant="body2">{params.value?.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{params.value?.email}</Typography>
                </Box>
            )
        },
        {
            field: 'rating',
            headerName: 'Rating',
            width: 140,
            renderCell: (params: GridRenderCellParams) => (
                <Stack>
                    <Rating value={params.value} readOnly size="small" />
                    {params.row.isVerifiedPurchase && <Typography variant="caption" color="success.main" sx={{ fontSize: '0.7rem' }}>Verified Purchase</Typography>}
                </Stack>
            )
        },
        {
            field: 'comment',
            headerName: 'Comment',
            flex: 2,
        },
        {
            field: 'status',
            headerName: 'Status',
            width: 120,
            renderCell: (params: GridRenderCellParams) => {
                let color: "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" = "default";
                if (params.value === 'Approved') color = "success";
                if (params.value === 'Rejected') color = "error";
                if (params.value === 'Pending') color = "warning";

                return <Chip label={params.value} color={color} size="small" />;
            }
        },
        {
            field: 'createdAt',
            headerName: 'Date',
            width: 150,
            valueFormatter: (params: any) => new Date(params.value).toLocaleString()
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 150,
            renderCell: (params: GridRenderCellParams) => (
                <Box>
                    {params.row.status === 'Pending' && (
                        <>
                            <Tooltip title="Approve">
                                <IconButton color="success" size="small" onClick={() => handleStatusChange(params.row._id, 'Approved')}>
                                    <CheckCircleIcon />
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Reject">
                                <IconButton color="error" size="small" onClick={() => handleStatusChange(params.row._id, 'Rejected')}>
                                    <CancelIcon />
                                </IconButton>
                            </Tooltip>
                        </>
                    )}
                    <Tooltip title="Delete">
                        <IconButton color="error" size="small" onClick={() => handleDelete(params.row._id)}>
                            <DeleteIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            )
        }
    ];

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h5" sx={{ mb: 3 }}>Reviews Management</Typography>
            <Paper sx={{ height: 600, width: '100%' }}>
                <DataGrid
                    rows={reviews}
                    columns={columns}
                    getRowId={(row: Review) => row._id}
                    loading={loading}
                    pagination
                    paginationMode="server"
                    rowCount={total}
                    pageSizeOptions={[20, 50, 100]}
                    paginationModel={{ page, pageSize }}
                    onPaginationModelChange={(model: GridPaginationModel) => {
                        setPage(model.page);
                        setPageSize(model.pageSize);
                    }}
                    disableRowSelectionOnClick
                />
            </Paper>
        </Box>
    );
};

export default Reviews;
