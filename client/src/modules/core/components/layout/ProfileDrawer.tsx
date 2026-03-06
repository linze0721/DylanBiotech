import React from "react";
import {
    Person,
    ShoppingCart,
    Favorite,
    Settings,
    Logout as LogoutIcon,
    Close as CloseIcon,
    ChevronRight,
} from "@mui/icons-material";
import {
    Box,
    Drawer,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Avatar,
    Typography,
    IconButton,
    Fade,
    Slide,
} from "@mui/material";
import { useLocation } from "react-router-dom";

interface ProfileDrawerProps {
    user: { name: string; email: string | null } | null;
    open: boolean;
    onClose: () => void;
    onTabClick: (path: string) => void;
    onLogout: () => void;
}

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({
    user,
    open,
    onClose,
    onTabClick,
    onLogout,
}) => {
    const location = useLocation();

    const userItems = user
        ? [
            { name: "Profile", path: "/profile?tab=profile", icon: <Person /> },
            { name: "My Orders", path: "/profile?tab=orders", icon: <ShoppingCart /> },
            { name: "Wishlist", path: "/profile?tab=wishlist", icon: <Favorite /> },
            { name: "Settings", path: "/profile?tab=settings", icon: <Settings /> },
        ]
        : [];

    return (
        <Drawer
            anchor="right"
            open={open}
            onClose={onClose}
            PaperProps={{
                sx: {
                    width: { xs: "85%", sm: "340px" },
                    maxWidth: "400px",
                    background: "var(--surface-primary)",
                    borderLeft: "1px solid var(--surface-secondary)",
                    boxShadow: "-10px 0 40px rgba(0, 0, 0, 0.1)",
                },
            }}
            transitionDuration={400}
        >
            {user && (
                <Box
                    sx={{
                        width: "100%",
                        height: "100%",
                        position: "relative",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    {/* Close button */}
                    <IconButton
                        onClick={onClose}
                        sx={{
                            position: "absolute",
                            top: 16,
                            right: 16,
                            color: "var(--text-secondary)",
                            backgroundColor: "var(--surface-secondary)",
                            "&:hover": {
                                backgroundColor: "var(--secondary-light)",
                                color: "var(--accent-rose)",
                                transform: "rotate(90deg)",
                            },
                            transition: "all 0.3s ease",
                            zIndex: 10,
                        }}
                    >
                        <CloseIcon />
                    </IconButton>

                    <Fade in={open} timeout={600}>
                        <Box
                            sx={{
                                p: 4,
                                pb: 3,
                                background: "#f8fafc",
                                borderBottom: "1px solid #e2e8f0",
                            }}
                        >
                            <Box
                                sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}
                            >
                                <Avatar
                                    src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                                        user.name
                                    )}&background=8b5cf6&color=ffffff&bold=true`}
                                    sx={{
                                        width: 80,
                                        height: 80,
                                        border: "3px solid var(--primary-main)",
                                        boxShadow: "0 4px 12px rgba(79, 70, 229, 0.2)",
                                        transition: "transform 0.3s ease",
                                        "&:hover": {
                                            transform: "scale(1.05)",
                                        },
                                    }}
                                />
                                <Box sx={{ flex: 1 }}>
                                    <Typography
                                        variant="h5"
                                        fontWeight="bold"
                                        sx={{ color: "#0F172A", mb: 0.5, lineHeight: 1.2 }}
                                    >
                                        {user.name}
                                    </Typography>
                                </Box>
                            </Box>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: "#4F46E5",
                                    backgroundColor: "#EEF2FF",
                                    px: 2,
                                    py: 1,
                                    borderRadius: "8px",
                                    fontSize: "0.85rem",
                                    border: "1px solid #C7D2FE",
                                }}
                            >
                                {user.email}
                            </Typography>
                        </Box>
                    </Fade>

                    <Box sx={{ flex: 1, overflowY: "auto", py: 2 }}>
                        <Typography
                            variant="caption"
                            sx={{
                                px: 3,
                                py: 1,
                                color: "#64748b",
                                fontWeight: 600,
                                textTransform: "uppercase",
                                letterSpacing: "0.1em",
                                fontSize: "0.7rem",
                            }}
                        >
                            Account
                        </Typography>
                        <List sx={{ px: 2, pt: 1 }}>
                            {userItems.map((item, index) => {
                                const isCurrentPath =
                                    location.pathname + location.search === item.path;
                                return (
                                    <Slide
                                        key={item.path}
                                        direction="left"
                                        in={open}
                                        timeout={400 + index * 100}
                                    >
                                        <ListItemButton
                                            onClick={() => onTabClick(item.path)}
                                            sx={{
                                                px: 2.5,
                                                py: 1.75,
                                                mb: 1.5,
                                                borderRadius: "12px",
                                                backgroundColor: isCurrentPath
                                                    ? "#EEF2FF"
                                                    : "transparent",
                                                color: isCurrentPath ? "#4F46E5" : "#334155",
                                                border: isCurrentPath
                                                    ? "1px solid #C7D2FE"
                                                    : "1px solid transparent",
                                                transition: "all 0.2s ease",
                                                "&:hover": {
                                                    backgroundColor: "#F8FAFC",
                                                    color: "#4F46E5",
                                                    transform: "translateX(4px)",
                                                },
                                            }}
                                        >
                                            <ListItemIcon
                                                sx={{
                                                    color: isCurrentPath ? "#4F46E5" : "#64748b",
                                                    minWidth: 40,
                                                    "& .MuiSvgIcon-root": {
                                                        fontSize: "1.4rem",
                                                    },
                                                }}
                                            >
                                                {item.icon}
                                            </ListItemIcon>
                                            <ListItemText
                                                primary={item.name}
                                                primaryTypographyProps={{
                                                    fontWeight: isCurrentPath ? 700 : 500,
                                                    fontSize: "0.95rem",
                                                }}
                                            />
                                            <ChevronRight
                                                sx={{
                                                    opacity: isCurrentPath ? 1 : 0.5,
                                                    transition: "all 0.3s ease",
                                                    fontSize: "1.2rem",
                                                }}
                                            />
                                        </ListItemButton>
                                    </Slide>
                                );
                            })}
                        </List>
                    </Box>

                    <Box
                        sx={{
                            borderTop: "1px solid #e2e8f0",
                            background: "#f8fafc",
                            p: 2,
                        }}
                    >
                        <Slide direction="up" in={open} timeout={600}>
                            <ListItemButton
                                onClick={onLogout}
                                sx={{
                                    px: 3,
                                    py: 2,
                                    borderRadius: "12px",
                                    backgroundColor: "#FEF2F2",
                                    color: "#EF4444",
                                    border: "1px solid #FECACA",
                                    transition: "all 0.2s ease",
                                    "&:hover": {
                                        backgroundColor: "#FEE2E2",
                                        transform: "translateY(-2px)",
                                        boxShadow: "0 4px 12px rgba(239, 68, 68, 0.1)",
                                    },
                                }}
                            >
                                <ListItemIcon sx={{ color: "#EF4444", minWidth: 40 }}>
                                    <LogoutIcon sx={{ fontSize: "1.4rem" }} />
                                </ListItemIcon>
                                <ListItemText
                                    primary="Logout"
                                    primaryTypographyProps={{
                                        fontWeight: 700,
                                        fontSize: "0.95rem",
                                    }}
                                />
                            </ListItemButton>
                        </Slide>
                    </Box>
                </Box>
            )}
        </Drawer>
    );
};
