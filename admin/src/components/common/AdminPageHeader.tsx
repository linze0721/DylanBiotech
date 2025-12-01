import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

interface AdminPageHeaderProps {
    title: string;
    description?: string;
    action?: ReactNode;
}

export default function AdminPageHeader({ title, description, action }: AdminPageHeaderProps) {
    return (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box>
                <Typography variant="h5" fontWeight="bold" color="text.primary">
                    {title}
                </Typography>
                {description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {description}
                    </Typography>
                )}
            </Box>
            {action && <Box>{action}</Box>}
        </Box>
    );
}
