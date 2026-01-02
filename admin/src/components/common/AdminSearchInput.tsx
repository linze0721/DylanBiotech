import { TextField, InputAdornment, type SxProps, type Theme } from '@mui/material';
import { Search } from '@mui/icons-material';

interface AdminSearchInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    sx?: SxProps<Theme>;
    size?: 'small' | 'medium';
}

export default function AdminSearchInput({
    value,
    onChange,
    placeholder = 'Search...',
    sx,
    size = 'small'
}: AdminSearchInputProps) {
    return (
        <TextField
            size={size}
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            InputProps={{
                startAdornment: (
                    <InputAdornment position="start">
                        <Search sx={{ mr: 1, color: 'text.secondary' }} />
                    </InputAdornment>
                ),
            }}
            sx={sx}
            fullWidth
        />
    );
}
