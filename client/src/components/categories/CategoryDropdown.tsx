import React from 'react';
import { Paper, Grow, Popper, ClickAwayListener, MenuList, MenuItem, ListItemText } from '@mui/material';
import { Link } from 'react-router-dom';
import type { Category } from '../../types/category';

interface CategoryDropdownProps {
    subcategories: Category[];
    isOpen: boolean;
    onClose: () => void;
    anchorEl: HTMLElement | null;
}

/**
 * Dropdown component for displaying subcategories
 * Uses Popper to break out of parent overflow containers
 */
export const CategoryDropdown: React.FC<CategoryDropdownProps> = ({
    subcategories,
    isOpen,
    onClose,
    anchorEl,
}) => {
    if (subcategories.length === 0) {
        return null;
    }

    return (
        <Popper
            open={isOpen}
            anchorEl={anchorEl}
            role={undefined}
            placement="bottom-start"
            transition
            disablePortal={false} // Render in a portal to escape overflow:hidden
            sx={{ zIndex: 1300 }}
        >
            {({ TransitionProps, placement }) => (
                <Grow
                    {...TransitionProps}
                    style={{
                        transformOrigin:
                            placement === 'bottom-start' ? 'left top' : 'left bottom',
                    }}
                >
                    <Paper
                        elevation={0}
                        sx={{
                            minWidth: 220,
                            maxWidth: 320,
                            mt: 1.5,
                            borderRadius: 3,
                            overflow: 'hidden',
                            boxShadow: '0 10px 40px -10px rgba(0,0,0,0.15), 0 0 2px rgba(0,0,0,0.1)',
                            border: '1px solid rgba(0,0,0,0.05)',
                        }}
                    >
                        <ClickAwayListener onClickAway={onClose}>
                            <MenuList
                                autoFocusItem={isOpen}
                                id="composition-menu"
                                aria-labelledby="composition-button"
                                sx={{ py: 1, maxHeight: 400, overflowY: 'auto' }}
                            >
                                {subcategories.map((subcategory) => (
                                    <MenuItem
                                        key={subcategory._id}
                                        component={Link}
                                        to={`/products?category=${subcategory._id}`}
                                        onClick={onClose}
                                        sx={{
                                            py: 1.5,
                                            px: 2.5,
                                            whiteSpace: 'normal',
                                            transition: 'all 0.2s',
                                            '&:hover': {
                                                backgroundColor: 'rgba(0,0,0,0.02)',
                                                color: 'primary.main',
                                                pl: 3, // Subtle shift effect
                                            },
                                        }}
                                    >
                                        <ListItemText
                                            primary={subcategory.name}
                                            primaryTypographyProps={{
                                                variant: 'body2',
                                                sx: {
                                                    fontWeight: 500,
                                                    fontSize: '0.9rem'
                                                },
                                            }}
                                        />
                                    </MenuItem>
                                ))}
                            </MenuList>
                        </ClickAwayListener>
                    </Paper>
                </Grow>
            )}
        </Popper>
    );
};
