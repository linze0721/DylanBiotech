import React from 'react';
import { TextField } from '@mui/material';
import type { TextFieldProps } from '@mui/material';

export const StyledInput = React.forwardRef<HTMLDivElement, TextFieldProps>(({ sx, ...props }, ref) => {
    return (
        <TextField
            inputRef={ref}
            fullWidth
            variant="outlined"
            sx={{
                mb: 3,
                "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    transition: "all 0.3s ease",
                    "&:hover": {
                        transform: "translateY(-2px)",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    },
                    "&.Mui-focused": {
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }
                },
                ...sx,
            }}
            {...props}
        />
    );
});
StyledInput.displayName = "StyledInput";
