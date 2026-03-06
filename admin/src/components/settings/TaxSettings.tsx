import {
    Paper,
    Typography,
    Divider,
    Grid,
    TextField,
    InputAdornment
} from '@mui/material';
import type { TaxSettingsType } from '../../types/settings';

interface TaxSettingsProps {
    settings: TaxSettingsType;
    onChange: (field: keyof TaxSettingsType, value: any) => void;
}

export default function TaxSettings({ settings, onChange }: TaxSettingsProps) {
    return (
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
                        value={settings.rate}
                        onChange={(e) => onChange('rate', e.target.value)}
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
                        value={settings.label}
                        onChange={(e) => onChange('label', e.target.value)}
                        helperText="Display name (e.g., GST, VAT)"
                    />
                </Grid>
            </Grid>
        </Paper>
    );
}
