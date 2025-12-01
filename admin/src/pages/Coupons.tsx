import { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Chip,
    IconButton,
    Pagination,
    Typography,
} from '@mui/material';
import { FiPlus, FiEdit2, FiTrash2, FiPercent, FiDollarSign } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/apiFetch';
import AdminPageHeader from '../components/common/AdminPageHeader';
import AdminSearchInput from '../components/common/AdminSearchInput';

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
        <Box>
            <AdminPageHeader
                title="Coupons & Offers"
                action={
                    <Button
                        variant="contained"
                        startIcon={<FiPlus />}
                        onClick={() => navigate('/admin/coupons/new')}
                        sx={{
                            background: 'linear-gradient(45deg, #6366f1 30%, #8b5cf6 90%)',
                            color: 'white',
                        }}
                    >
                        Create Coupon
                    </Button>
                }
            />

            <Paper sx={{ mb: 3, p: 2 }}>
                <AdminSearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Search coupons..."
                />
            </Paper>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Code</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Value</TableCell>
                            <TableCell>Usage</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Validity</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {coupons.map((coupon) => (
                            <TableRow key={coupon._id}>
                                <TableCell>
                                    <Typography fontWeight="bold" sx={{ fontFamily: 'monospace' }}>
                                        {coupon.code}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        icon={coupon.type === 'PERCENTAGE' ? <FiPercent /> : <FiDollarSign />}
                                        label={coupon.type === 'PERCENTAGE' ? 'Percentage' : 'Fixed Amount'}
                                        size="small"
                                        variant="outlined"
                                    />
                                </TableCell>
                                <TableCell>
                                    {coupon.type === 'PERCENTAGE' ? `${coupon.value}%` : `$${coupon.value}`}
                                </TableCell>
                                <TableCell>
                                    {coupon.usedCount} / {coupon.usageLimit || '∞'}
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={coupon.isActive ? 'Active' : 'Inactive'}
                                        color={coupon.isActive ? 'success' : 'default'}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <Typography variant="caption" display="block">
                                        {new Date(coupon.startDate).toLocaleDateString()} -
                                    </Typography>
                                    <Typography variant="caption" display="block">
                                        {new Date(coupon.endDate).toLocaleDateString()}
                                    </Typography>
                                </TableCell>
                                <TableCell align="right">
                                    <IconButton size="small" onClick={() => navigate(`/admin/coupons/${coupon._id}`)}>
                                        <FiEdit2 />
                                    </IconButton>
                                    <IconButton size="small" color="error" onClick={() => handleDelete(coupon._id)}>
                                        <FiTrash2 />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                        {coupons.length === 0 && !loading && (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                                    <Typography color="text.secondary">No coupons found.</Typography>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(_, p) => setPage(p)}
                    color="primary"
                />
            </Box>
        </Box>
    );
}
