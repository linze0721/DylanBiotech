import React from 'react';
import { TextField, TextFieldProps } from '@mui/material';

export const StyledInput: React.FC<TextFieldProps> = ({ sx, ...props }) => {
    return (
        <TextField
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
};
