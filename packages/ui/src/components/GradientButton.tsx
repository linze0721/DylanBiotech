import React from 'react';
import { Button, CircularProgress, useTheme } from '@mui/material';
import type { ButtonProps } from '@mui/material';

interface GradientButtonProps extends ButtonProps {
    loading?: boolean;
    gradient?: 'primary' | 'secondary';
}

export const GradientButton: React.FC<GradientButtonProps> = ({
    children,
    loading = false,
    gradient = 'primary',
    sx,
    disabled,
    ...props
}) => {
    const theme = useTheme();

    const bgColor = gradient === 'secondary' ? theme.palette.secondary.main : theme.palette.primary.main;
    const hoverColor = gradient === 'secondary' ? theme.palette.secondary.dark : theme.palette.primary.dark;

    return (
        <Button
            variant="contained"
            disabled={loading || disabled}
            sx={{
                py: 1.5,
                borderRadius: 2,
                background: bgColor,
                fontSize: "1.1rem",
                fontWeight: "bold",
                textTransform: "none",
                boxShadow: 'none',
                "&:hover": {
                    background: hoverColor,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                },
                ...sx,
            }}
            {...props}
        >
            {loading ? (
                <>
                    {children} <CircularProgress size={20} color="inherit" sx={{ ml: 1 }} />
                </>
            ) : (
                children
            )}
        </Button>
    );
};
