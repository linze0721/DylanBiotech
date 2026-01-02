import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    TextField,
    Switch,
    FormControlLabel,
    Button,
    CircularProgress,
    Divider,
    InputAdornment
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { apiFetch } from '../utils/apiFetch';
import { toast } from 'react-hot-toast';

interface PaymentSettings {
    razorpay: {
        enabled: boolean;
        keyId: string;
        keySecret: string;
    };
}

interface TaxSettings {
    rate: number;
    label: string;
}

interface ShippingSettings {
    standardCost: number;
    freeShippingThreshold: number;
}

interface SettingsResponse {
    payment: PaymentSettings;
    tax: TaxSettings;
    shipping: ShippingSettings;
}

export default function Settings() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form State
    const [paymentSettings, setPaymentSettings] = useState<PaymentSettings>({
        razorpay: {
            enabled: false,
            keyId: '',
            keySecret: ''
        }
    });

    const [taxSettings, setTaxSettings] = useState<TaxSettings>({
        rate: 18,
        label: 'GST'
    });

    const [shippingSettings, setShippingSettings] = useState<ShippingSettings>({
        standardCost: 50,
        freeShippingThreshold: 500
    });

    // Fetch Settings
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setLoading(true);
                const data = await apiFetch<SettingsResponse>('/settings/admin');

                if (data.payment) {
                    setPaymentSettings(data.payment);
                }
                if (data.tax) {
                    setTaxSettings(data.tax);
                }
                if (data.shipping) {
                    setShippingSettings(data.shipping);
                }
            } catch (error) {
                console.error('Failed to fetch settings:', error);
                toast.error('Failed to load settings');
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    // Handle Input Changes
    const handleRazorpayChange = (field: keyof PaymentSettings['razorpay'], value: any) => {
        setPaymentSettings(prev => ({
            ...prev,
            razorpay: {
                ...prev.razorpay,
                [field]: value
            }
        }));
    };

    const handleTaxChange = (field: keyof TaxSettings, value: any) => {
        setTaxSettings(prev => ({
            ...prev,
            [field]: field === 'rate' ? Number(value) : value
        }));
    };

    const handleShippingChange = (field: keyof ShippingSettings, value: any) => {
        setShippingSettings(prev => ({
            ...prev,
            [field]: Number(value)
        }));
    };

    // Save Settings
    const handleSave = async () => {
        try {
            setSaving(true);
            await apiFetch('/settings/admin', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    payment: paymentSettings,
                    tax: taxSettings,
                    shipping: shippingSettings
                })
            });

            toast.success('Settings saved successfully');
        } catch (error) {
            console.error('Error saving settings:', error);
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h5" fontWeight="bold">
                    Settings
                </Typography>
                <Button
                    variant="contained"
                    startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                </Button>
            </Box>

            <Grid container spacing={3}>
                {/* Tax Settings */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" gutterBottom>
                            Tax Settings
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Tax Rate"
                                    variant="outlined"
                                    type="number"
                                    value={taxSettings.rate}
                                    onChange={(e) => handleTaxChange('rate', e.target.value)}
                                    InputProps={{
                                        endAdornment: <InputAdornment position="end">%</InputAdornment>
                                    }}
                                    helperText="Applied on subtotal (e.g., 18 for 18%)"
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Tax Label"
                                    variant="outlined"
                                    value={taxSettings.label}
                                    onChange={(e) => handleTaxChange('label', e.target.value)}
                                    helperText="Display name (e.g., GST, VAT)"
                                />
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                {/* Shipping Settings */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <Paper sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" gutterBottom>
                            Shipping Settings
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Standard Shipping Cost"
                                    variant="outlined"
                                    type="number"
                                    value={shippingSettings.standardCost}
                                    onChange={(e) => handleShippingChange('standardCost', e.target.value)}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start">₹</InputAdornment>
                                    }}
                                    helperText="Flat shipping fee"
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Free Shipping Threshold"
                                    variant="outlined"
                                    type="number"
                                    value={shippingSettings.freeShippingThreshold}
                                    onChange={(e) => handleShippingChange('freeShippingThreshold', e.target.value)}
                                    InputProps={{
                                        startAdornment: <InputAdornment position="start">₹</InputAdornment>
                                    }}
                                    helperText="Free shipping above this amount"
                                />
                            </Grid>
                        </Grid>
                    </Paper>
                </Grid>

                {/* Payment Gateway Settings */}
                <Grid size={{ xs: 12, md: 8 }}>
                    <Paper sx={{ p: 3, borderRadius: 2 }}>
                        <Typography variant="h6" gutterBottom>
                            Payment Gateways
                        </Typography>
                        <Divider sx={{ mb: 3 }} />

                        {/* Razorpay Section */}
                        <Box sx={{ mb: 2 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="subtitle1" fontWeight="medium">
                                    Razorpay
                                </Typography>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={paymentSettings.razorpay.enabled}
                                            onChange={(e) => handleRazorpayChange('enabled', e.target.checked)}
                                            color="primary"
                                        />
                                    }
                                    label={paymentSettings.razorpay.enabled ? "Enabled" : "Disabled"}
                                />
                            </Box>

                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12 }}>
                                    <TextField
                                        fullWidth
                                        label="Key ID"
                                        variant="outlined"
                                        value={paymentSettings.razorpay.keyId}
                                        onChange={(e) => handleRazorpayChange('keyId', e.target.value)}
                                        helperText="Public Key from Razorpay Dashboard"
                                    />
                                </Grid>
                                <Grid size={{ xs: 12 }}>
                                    <TextField
                                        fullWidth
                                        label="Key Secret"
                                        variant="outlined"
                                        type="password"
                                        value={paymentSettings.razorpay.keySecret}
                                        onChange={(e) => handleRazorpayChange('keySecret', e.target.value)}
                                        helperText="Secret Key (Never shared with client)"
                                    />
                                </Grid>
                            </Grid>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
}
