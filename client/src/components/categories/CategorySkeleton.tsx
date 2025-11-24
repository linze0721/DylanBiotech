import React from 'react';
import { Box, Skeleton, Stack } from '@mui/material';

/**
 * Loading skeleton for CategoryBar
 * Displays placeholder UI while category data is being fetched
 */
export const CategorySkeleton: React.FC = () => {
    return (
        <Box
            sx={{
                width: '100%',
                backgroundColor: 'background.paper',
                borderBottom: 1,
                borderColor: 'divider',
                py: 1.5,
                px: 2,
            }}
        >
            <Stack direction="row" spacing={3} sx={{ overflowX: 'auto' }}>
                {[1, 2, 3, 4, 5, 6].map((item) => (
                    <Skeleton
                        key={item}
                        variant="rectangular"
                        width={100}
                        height={36}
                        sx={{
                            borderRadius: 1,
                            flexShrink: 0,
                        }}
                    />
                ))}
            </Stack>
        </Box>
    );
};
