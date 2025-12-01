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
}

export default function AdminFilterSelect({
    value,
    label,
    onChange,
    options,
    minWidth = 200,
    fullWidth = false,
    sx
}: AdminFilterSelectProps) {
    const handleChange = (event: SelectChangeEvent<string | number>) => {
        onChange(event.target.value as string);
    };

    return (
        <FormControl
            size="small"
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
                sx={{ bgcolor: 'white' }}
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
