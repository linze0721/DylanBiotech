import {
    Paper,
    Typography,
    Divider,
    Grid,
    TextField,
    InputAdornment
} from '@mui/material';
import type { ShippingSettingsType } from '../../types/settings';

interface ShippingSettingsProps {
    settings: ShippingSettingsType;
    onChange: (field: keyof ShippingSettingsType, value: any) => void;
}

export default function ShippingSettings({ settings, onChange }: ShippingSettingsProps) {
    return (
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
                        value={settings.standardCost}
                        onChange={(e) => onChange('standardCost', e.target.value)}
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
                        value={settings.freeShippingThreshold}
                        onChange={(e) => onChange('freeShippingThreshold', e.target.value)}
                        InputProps={{
                            startAdornment: <InputAdornment position="start">₹</InputAdornment>
                        }}
                        helperText="Free shipping above this amount"
                    />
                </Grid>
            </Grid>
        </Paper>
    );
}
