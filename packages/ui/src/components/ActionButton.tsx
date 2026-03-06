import React from 'react';
import { FiEdit2, FiTrash2, FiEye, FiCopy, FiClock } from 'react-icons/fi';
import { Button } from './Button';

export type ActionType = 'edit' | 'delete' | 'view' | 'duplicate' | 'history';

export interface ActionButtonProps {
    action: ActionType;
    onClick?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
    href?: string;
    title?: string;
    disabled?: boolean;
    loading?: boolean;
    className?: string;
}

const actionConfig = {
    edit: {
        icon: FiEdit2,
        variant: 'action-edit',
        defaultTitle: 'Edit',
    },
    delete: {
        icon: FiTrash2,
        variant: 'action-delete',
        defaultTitle: 'Delete',
    },
    view: {
        icon: FiEye,
        variant: 'action-view',
        defaultTitle: 'View',
    },
    duplicate: {
        icon: FiCopy,
        variant: 'action-duplicate',
        defaultTitle: 'Duplicate',
    },
    history: {
        icon: FiClock,
        variant: 'action-history',
        defaultTitle: 'History',
    },
} as const;

export const ActionButton: React.FC<ActionButtonProps> = ({
    action,
    title,
    loading,
    disabled,
    className = "",
    onClick,
    ...props
}) => {
    const config = actionConfig[action];
    const Icon = config.icon;

    const handleClick = (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (onClick) {
            onClick(e);
        }
    };

    return (
        <Button
            variant={config.variant as any}
            size="icon"
            title={title || config.defaultTitle}
            disabled={disabled || loading}
            className={`min-h-0 h-auto border-none transition-colors ${className}`}
            onClick={handleClick}
            {...props}
        >
            {loading ? (
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
            ) : (
                <Icon className="text-lg" />
            )}
        </Button>
    );
};
