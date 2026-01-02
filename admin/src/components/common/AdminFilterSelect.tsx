import { FormControl, InputLabel, Select, MenuItem, type SelectChangeEvent, type SxProps, type Theme } from '@mui/material';

interface Option {
    value: string | number;
    label: string;
}

interface AdminFilterSelectProps {
    value: string | number;
    label: string;
    onChange: (value: string) => void;
    options: Option[];
    minWidth?: number | string;
    fullWidth?: boolean;
    sx?: SxProps<Theme>;
    size?: 'small' | 'medium';
}

export default function AdminFilterSelect({
    value,
    label,
    onChange,
    options,
    minWidth = 200,
    fullWidth = false,
    sx,
    size = 'small'
}: AdminFilterSelectProps) {
    const handleChange = (event: SelectChangeEvent<string | number>) => {
        onChange(event.target.value as string);
    };

    return (
        <FormControl
            size={size}
            fullWidth={fullWidth}
            sx={{
                minWidth: fullWidth ? undefined : minWidth,
                ...sx
            }}
        >
            <InputLabel>{label}</InputLabel>
            <Select
                value={value}
                label={label}
                onChange={handleChange}
                sx={{ bgcolor: 'background.paper' }}
            >
                {options.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                        {option.label}
                    </MenuItem>
                ))}
            </Select>
        </FormControl>
    );
}
