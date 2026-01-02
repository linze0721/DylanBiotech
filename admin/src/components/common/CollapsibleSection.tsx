import React, { useState, useEffect } from 'react';
import { Paper, Typography, IconButton, Collapse, Box, Badge } from '@mui/material';
import { FiChevronDown, FiChevronUp, FiAlertCircle } from 'react-icons/fi';

interface CollapsibleSectionProps {
    id: string;
    title: string;
    icon?: React.ReactNode;
    children: React.ReactNode;
    defaultOpen?: boolean;
    hasError?: boolean;
    errorCount?: number;
    persistKey?: string; // Key for localStorage persistence
    quickMode?: boolean;
    hideInQuickMode?: boolean;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
    id,
    title,
    icon,
    children,
    defaultOpen = true,
    hasError = false,
    errorCount = 0,
    persistKey,
    quickMode = false,
    hideInQuickMode = false,
}) => {
    // Don't render if hidden in quick mode
    if (quickMode && hideInQuickMode) {
        return null;
    }

    // Initialize from localStorage or default
    const getInitialState = () => {
        if (persistKey) {
            const stored = localStorage.getItem(`collapsible_${persistKey}_${id}`);
            if (stored !== null) {
                return stored === 'true';
            }
        }
        return defaultOpen;
    };

    const [isOpen, setIsOpen] = useState(getInitialState);

    // Auto-expand if there are errors
    useEffect(() => {
        if (hasError) {
            setIsOpen(true);
        }
    }, [hasError]);

    // Persist state to localStorage
    useEffect(() => {
        if (persistKey) {
            localStorage.setItem(`collapsible_${persistKey}_${id}`, String(isOpen));
        }
    }, [isOpen, persistKey, id]);

    const handleToggle = () => {
        setIsOpen(!isOpen);
    };

    return (
        <Paper
            sx={{
                mb: 3,
                overflow: 'hidden',
                border: hasError ? '1px solid' : 'none',
                borderColor: hasError ? 'error.main' : 'transparent',
            }}
        >
            {/* Header - Always visible */}
            <Box
                onClick={handleToggle}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    p: 2,
                    cursor: 'pointer',
                    bgcolor: isOpen ? 'background.paper' : 'grey.50',
                    transition: 'background-color 0.2s',
                    '&:hover': {
                        bgcolor: 'grey.100',
                    },
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    {icon && (
                        <Box sx={{ color: hasError ? 'error.main' : 'primary.main', display: 'flex' }}>
                            {icon}
                        </Box>
                    )}
                    <Typography variant="h6" sx={{ fontWeight: 'bold', color: hasError ? 'error.main' : 'text.primary' }}>
                        {title}
                    </Typography>
                    {hasError && errorCount > 0 && (
                        <Badge badgeContent={errorCount} color="error" sx={{ ml: 1 }}>
                            <FiAlertCircle color="red" />
                        </Badge>
                    )}
                </Box>
                <IconButton size="small" sx={{ color: 'text.secondary' }}>
                    {isOpen ? <FiChevronUp size={20} /> : <FiChevronDown size={20} />}
                </IconButton>
            </Box>

            {/* Collapsible Content */}
            <Collapse in={isOpen}>
                <Box sx={{ p: 3, pt: 2 }}>
                    {children}
                </Box>
            </Collapse>
        </Paper>
    );
};

export default CollapsibleSection;
