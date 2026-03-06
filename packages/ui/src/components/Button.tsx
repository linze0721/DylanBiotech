import React from "react";
import { Link } from "react-router-dom";
import { CircularProgress } from "@mui/material";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "white" | "action-edit" | "action-delete" | "action-view" | "action-duplicate" | "action-history";
    size?: "sm" | "md" | "lg" | "icon";
    isLoading?: boolean;
    href?: string; // If provided, renders as Link
    fullWidth?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = "primary",
    size = "md",
    isLoading = false,
    href,
    fullWidth = false,
    leftIcon,
    rightIcon,
    className = "",
    disabled,
    ...props
}) => {
    const baseStyles = "inline-flex items-center justify-center rounded-lg font-medium transition-colors active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";

    const variants = {
        primary: "bg-primary text-white hover:bg-accent shadow-sm",
        secondary: "bg-surface text-text-primary border border-border-subtle hover:bg-surface-highlight shadow-sm",
        outline: "bg-transparent text-primary border border-primary hover:bg-primary/5",
        ghost: "bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-highlight",
        danger: "bg-red-600 text-white hover:bg-red-700 shadow-sm",
        white: "bg-surface text-text-primary hover:bg-surface-highlight shadow-sm",
        "action-edit": "bg-transparent text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/20",
        "action-delete": "bg-transparent text-rose-600 hover:text-rose-700 hover:bg-rose-50/50 dark:text-rose-400 dark:hover:bg-rose-900/20",
        "action-view": "bg-transparent text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20",
        "action-duplicate": "bg-transparent text-purple-600 hover:text-purple-700 hover:bg-purple-50 dark:text-purple-400 dark:hover:bg-purple-900/20",
        "action-history": "bg-transparent text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-900/20",
    };

    const sizes = {
        sm: "px-4 py-1.5 text-xs",
        md: "px-6 py-2.5 text-sm",
        lg: "px-8 py-3.5 text-base",
        icon: "p-2",
    };

    const widthStyles = fullWidth ? "w-full" : "";

    const combinedClassName = `${baseStyles} ${variants[variant]} ${sizes[size]} ${widthStyles} ${className}`;

    const content = (
        <>
            {isLoading && <CircularProgress size={16} color="inherit" className="mr-3" />}
            {!isLoading && leftIcon && <span className="mr-3">{leftIcon}</span>}
            {children}
            {!isLoading && rightIcon && <span className="ml-3">{rightIcon}</span>}
        </>
    );

    if (href) {
        return (
            <Link to={href} className={combinedClassName}>
                {content}
            </Link>
        );
    }

    return (
        <button className={combinedClassName} disabled={isLoading || disabled} {...props}>
            {content}
        </button>
    );
};
