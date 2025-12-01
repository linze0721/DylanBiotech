import React from 'react';
import { Button, ButtonProps, CircularProgress, useTheme } from '@mui/material';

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

    const primaryGradient = `linear-gradient(45deg, ${theme.palette.primary.light}, ${theme.palette.primary.main})`;
    const secondaryGradient = `linear-gradient(45deg, ${theme.palette.secondary.light}, ${theme.palette.secondary.main})`;

    const bgGradient = gradient === 'secondary' ? secondaryGradient : primaryGradient;
    const hoverGradient = gradient === 'secondary'
        ? `linear-gradient(45deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`
        : `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`;

    return (
        <Button
            variant="contained"
            disabled={loading || disabled}
            sx={{
                py: 1.5,
                borderRadius: 2,
                background: bgGradient,
                fontSize: "1.1rem",
                fontWeight: "bold",
                textTransform: "none",
                boxShadow: `0 4px 15px ${gradient === 'secondary' ? theme.palette.secondary.light : theme.palette.primary.light}66`, // 66 is approx 40% opacity
                "&:hover": {
                    background: hoverGradient,
                    boxShadow: `0 6px 20px ${gradient === 'secondary' ? theme.palette.secondary.main : theme.palette.primary.main}99`, // 99 is approx 60% opacity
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
