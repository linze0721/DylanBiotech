import { Box, type SxProps, type Theme } from '@mui/material';
import { type ReactNode } from 'react';

interface ScrollableBoxProps {
    children: ReactNode;
    direction?: 'horizontal' | 'vertical' | 'both';
    sx?: SxProps<Theme>;
    className?: string;
}

export default function ScrollableBox({
    children,
    direction = 'horizontal',
    sx,
    className,
}: ScrollableBoxProps) {
    const scrollStyles: SxProps<Theme> = {
        overflowX: direction === 'horizontal' || direction === 'both' ? 'auto' : 'visible',
        overflowY: direction === 'vertical' || direction === 'both' ? 'auto' : 'visible',
        // Hide scrollbar for all browsers
        scrollbarWidth: 'none', // Firefox
        msOverflowStyle: 'none', // IE and Edge
        '&::-webkit-scrollbar': {
            display: 'none', // Chrome, Safari, Opera
        },
        ...sx,
    };

    return (
        <Box sx={scrollStyles} className={className}>
            {children}
        </Box>
    );
}
