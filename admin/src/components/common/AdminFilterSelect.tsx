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

    // Generate a unique ID for aria-controls
    const labelId = `admin-filter-select-label-${label.replace(/\s+/g, '-').toLowerCase()}`;

    return (
        <FormControl
            size={size}
            variant="outlined"
            fullWidth={fullWidth}
            sx={{
                minWidth: fullWidth ? undefined : minWidth,
                '& .MuiOutlinedInput-root': {
                    borderRadius: '0.5rem', // Match trailing input fields 
                    bgcolor: 'background.paper',
                },
                ...sx
            }}
        >
            <InputLabel id={labelId} shrink={true} sx={{ bgcolor: 'background.paper', px: 0.5 }}>{label}</InputLabel>
            <Select
                labelId={labelId}
                value={value}
                label={label}
                notched={true}
                displayEmpty={true}
                onChange={handleChange}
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
