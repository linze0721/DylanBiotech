import React, { useState, useEffect } from 'react';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { apiFetch } from '@/utils/apiFetch';
import { Address } from '@/types/user';
import { COUNTRIES, getStatesForCountry } from '@/utils/countryStates';
import {
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    IconButton,
    InputLabel,
    MenuItem,
    Select,
    Switch,
    TextField,
    Typography,
    Alert,
    CircularProgress,
    Stack
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Home as HomeIcon,
    Work as WorkIcon,
    LocationOn as LocationIcon,

    Close as CloseIcon
} from '@mui/icons-material';

export const AddressTab: React.FC = () => {
    const { user, setUser } = useAuth();
    const [openDialog, setOpenDialog] = useState(false);
    const [editingAddress, setEditingAddress] = useState<Address | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        street: '',
        landmark: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'India',
        type: 'Home',
        isDefault: false
    });

    // Fetch user profile with addresses on mount
    useEffect(() => {
        const fetchAddresses = async () => {
            try {
                setLoading(true);
                const res = await apiFetch('/users/profile');

                if (!res.ok) {
                    throw new Error('Failed to fetch addresses');
                }

                const responseData = await res.json();

                // Update user context with addresses
                if (user) {
                    setUser({ ...user, addresses: responseData.data.addresses });
                }
            } catch (err: any) {
                console.error('Error fetching addresses:', err);
                setError(err.message || 'Failed to load addresses');
            } finally {
                setLoading(false);
            }
        };

        // Only fetch if user exists and addresses are not already loaded
        if (user && !user.addresses) {
            fetchAddresses();
        }
    }, [user?._id]); // Only re-run if user ID changes

    const handleOpenDialog = (address?: Address) => {
        if (address) {
            setEditingAddress(address);
            setFormData({
                name: address.name,
                phone: address.phone,
                street: address.street,
                landmark: address.landmark || '',
                city: address.city,
                state: address.state,
                zipCode: address.zipCode,
                country: address.country,
                type: address.type,
                isDefault: address.isDefault
            });
        } else {
            setEditingAddress(null);
            setFormData({
                name: '',
                phone: '',
                street: '',
                landmark: '',
                city: '',
                state: '',
                zipCode: '',
                country: 'India',
                type: 'Home',
                isDefault: false
            });
        }
        setOpenDialog(true);
        setError(null);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingAddress(null);
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            setError(null);

            const url = editingAddress
                ? `/users/profile/address/${editingAddress._id}`
                : '/users/profile/address';

            const method = editingAddress ? 'PUT' : 'POST';

            const res = await apiFetch(url, {
                method,
                body: JSON.stringify(formData)
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.message || 'Failed to save address');
            }

            const responseData = await res.json();

            // Update user context with new addresses
            if (user) {
                setUser({ ...user, addresses: responseData.data.addresses });
            }

            handleCloseDialog();
        } catch (err: any) {
            setError(err.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this address?')) return;

        try {
            setLoading(true);
            const res = await apiFetch(`/users/profile/address/${id}`, {
                method: 'DELETE'
            });

            if (!res.ok) {
                throw new Error('Failed to delete address');
            }

            const responseData = await res.json();
            if (user) {
                setUser({ ...user, addresses: responseData.data.addresses });
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSetDefault = async (id: string) => {
        try {
            setLoading(true);
            const res = await apiFetch(`/users/profile/address/${id}/default`, {
                method: 'PUT'
            });

            if (!res.ok) {
                throw new Error('Failed to set default address');
            }

            const responseData = await res.json();
            if (user) {
                setUser({ ...user, addresses: responseData.data.addresses });
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const getIcon = (type: string) => {
        switch (type) {
            case 'Home': return <HomeIcon />;
            case 'Work': return <WorkIcon />;
            default: return <LocationIcon />;
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" fontWeight="bold">My Addresses</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenDialog()}
                >
                    Add New Address
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                {user?.addresses?.map((address: Address) => (
                    <Box
                        key={address._id}
                        sx={{
                            width: {
                                xs: '100%',
                                md: 'calc(50% - 12px)',
                                lg: 'calc(33.333% - 16px)'
                            },
                            display: 'flex'
                        }}
                    >
                        <Card
                            variant="outlined"
                            sx={{
                                width: '100%',
                                position: 'relative',
                                borderColor: address.isDefault ? 'primary.main' : 'divider',
                                borderWidth: address.isDefault ? 2 : 1,
                                cursor: !address.isDefault ? 'pointer' : 'default',
                                transition: 'all 0.2s ease',
                                '&:hover': !address.isDefault ? {
                                    borderColor: 'primary.light',
                                    boxShadow: 2,
                                    transform: 'translateY(-2px)'
                                } : {}
                            }}
                            onClick={() => !address.isDefault && handleSetDefault(address._id)}
                        >
                            <CardContent>
                                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                    <Box sx={{ color: 'text.secondary', mr: 1 }}>
                                        {getIcon(address.type)}
                                    </Box>
                                    <Typography variant="subtitle1" fontWeight="bold">
                                        {address.type}
                                    </Typography>
                                    {address.isDefault && (
                                        <Chip
                                            label="Selected"
                                            size="small"
                                            color="primary"
                                            sx={{ ml: 2, height: 24 }}
                                        />
                                    )}
                                </Box>

                                <Typography variant="body1" gutterBottom>{address.street}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {address.city}, {address.state} {address.zipCode}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {address.country}
                                </Typography>

                                <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleOpenDialog(address);
                                        }}
                                    >
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(address._id);
                                        }}
                                    >
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </Box>
                            </CardContent>
                        </Card>
                    </Box>
                ))}
            </Box>

            {(!user?.addresses || user.addresses.length === 0) && (
                <Box sx={{ textAlign: 'center', py: 8, color: 'text.secondary' }}>
                    <LocationIcon sx={{ fontSize: 60, mb: 2, opacity: 0.5 }} />
                    <Typography>No addresses saved yet.</Typography>
                </Box>
            )}

            {/* Add/Edit Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {editingAddress ? 'Edit Address' : 'Add New Address'}
                    <IconButton onClick={handleCloseDialog} size="small">
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Full Name"
                            fullWidth
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                        <TextField
                            label="Phone Number"
                            fullWidth
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            required
                        />
                        <TextField
                            label="Street Address"
                            fullWidth
                            value={formData.street}
                            onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                        />
                        <TextField
                            label="Landmark (Optional)"
                            fullWidth
                            value={formData.landmark}
                            onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                        />
                        <Stack direction="row" spacing={2}>
                            <TextField
                                label="City"
                                fullWidth
                                value={formData.city}
                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            />
                            <TextField
                                label="Zip Code"
                                fullWidth
                                value={formData.zipCode}
                                onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                            />
                        </Stack>
                        <Stack direction="row" spacing={2}>
                            <FormControl fullWidth>
                                <InputLabel>Country</InputLabel>
                                <Select
                                    value={formData.country}
                                    label="Country"
                                    onChange={(e) => {
                                        const newCountry = e.target.value;
                                        setFormData({ ...formData, country: newCountry, state: '' });
                                    }}
                                >
                                    {COUNTRIES.map((country: any) => (
                                        <MenuItem key={country} value={country}>{country}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth>
                                <InputLabel>State</InputLabel>
                                <Select
                                    value={formData.state}
                                    label="State"
                                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                >
                                    {getStatesForCountry(formData.country).map((state: any) => (
                                        <MenuItem key={state} value={state}>{state}</MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Stack>
                        <FormControl fullWidth>
                            <InputLabel>Address Type</InputLabel>
                            <Select
                                value={formData.type}
                                label="Address Type"
                                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                            >
                                <MenuItem value="Home">Home</MenuItem>
                                <MenuItem value="Work">Work</MenuItem>
                                <MenuItem value="Other">Other</MenuItem>
                            </Select>
                        </FormControl>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.isDefault}
                                    onChange={(e) => setFormData({ ...formData, isDefault: e.target.checked })}
                                />
                            }
                            label="Set as default address"
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={loading || !formData.name || !formData.phone || !formData.street || !formData.city || !formData.zipCode}
                    >
                        {loading ? <CircularProgress size={24} /> : 'Save Address'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};
