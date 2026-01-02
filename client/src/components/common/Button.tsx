import React from "react";
import { Link } from "react-router-dom";
import { CircularProgress } from "@mui/material";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "outline" | "ghost" | "danger" | "white";
    size?: "sm" | "md" | "lg";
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
    const baseStyles = "inline-flex items-center justify-center rounded-full font-bold transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";

    const variants = {
        primary: "bg-indigo-600 !text-white !font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 hover:shadow-xl hover:-translate-y-0.5",
        secondary: "bg-white text-black border border-gray-200 hover:bg-gray-50 hover:border-gray-300 shadow-sm hover:shadow-md",
        outline: "bg-transparent text-black border-2 border-black hover:bg-black hover:text-white",
        ghost: "bg-transparent text-black hover:bg-gray-100",
        danger: "bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-600/20",
        white: "bg-white text-black hover:bg-gray-100 shadow-lg hover:shadow-xl",
    };

    const sizes = {
        sm: "px-4 py-1.5 text-xs",
        md: "px-6 py-2.5 text-sm",
        lg: "px-8 py-3.5 text-base",
    };

    const widthStyles = fullWidth ? "w-full" : "";

    const combinedClassName = `${baseStyles} ${variants[variant]} ${sizes[size]} ${widthStyles} ${className}`;

    const content = (
        <>
            {isLoading && <CircularProgress size={16} color="inherit" className="mr-2" />}
            {!isLoading && leftIcon && <span className="mr-2">{leftIcon}</span>}
            {children}
            {!isLoading && rightIcon && <span className="ml-2">{rightIcon}</span>}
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
