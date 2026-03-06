import {
    Paper,
    Typography,
    Divider,
    Box,
    Switch,
    FormControlLabel,
    Grid,
    TextField
} from '@mui/material';
import type { PaymentSettingsType } from '../../types/settings';

interface PaymentSettingsProps {
    settings: PaymentSettingsType;
    onChange: (field: keyof PaymentSettingsType['razorpay'], value: any) => void;
}

export default function PaymentSettings({ settings, onChange }: PaymentSettingsProps) {
    return (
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
                                checked={settings.razorpay.enabled}
                                onChange={(e) => onChange('enabled', e.target.checked)}
                                color="primary"
                            />
                        }
                        label={settings.razorpay.enabled ? "Enabled" : "Disabled"}
                    />
                </Box>

                <Grid container spacing={2}>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label="Key ID"
                            variant="outlined"
                            value={settings.razorpay.keyId}
                            onChange={(e) => onChange('keyId', e.target.value)}
                            helperText="Public Key from Razorpay Dashboard"
                        />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label="Key Secret"
                            variant="outlined"
                            type="password"
                            value={settings.razorpay.keySecret}
                            onChange={(e) => onChange('keySecret', e.target.value)}
                            helperText="Secret Key (Never shared with client)"
                        />
                    </Grid>
                </Grid>
            </Box>
        </Paper>
    );
}
