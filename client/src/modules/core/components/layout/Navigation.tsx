"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';
import { SearchBar } from '@/modules/core/components/SearchBar';
import { PromotionalBanner } from './PromotionalBanner';
import { Button } from '@dylan/ui';
import {
  Menu as MenuIcon,
  Person,
  ShoppingCart,
  FavoriteBorder,
  Favorite,
  Settings,
  Logout as LogoutIcon,
  Close as CloseIcon,
  ChevronRight,
  LocationOn as LocationIcon,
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

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const cartCount = useCartStore((state) => state.itemCount);
  const wishlistCount = useWishlistStore((state) => state.itemCount);
  const location = useLocation();
  const navigate = useNavigate();
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  // Get user's current location on mount
  useEffect(() => {
    if (!user?.addresses?.find(a => a.isDefault)) {
      getCurrentLocation();
    }
  }, [user]);

  const getCurrentLocation = async () => {
    if (loadingLocation) return;

    setLoadingLocation(true);

    const fetchIpLocation = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        if (response.ok) {
          const data = await response.json();
          if (data.city) {
            setCurrentLocation(data.city);
            return;
          }
        }
        setCurrentLocation('Location unavailable');
      } catch (error) {
        console.warn('IP location failed', error);
        setCurrentLocation('Location unavailable');
      } finally {
        setLoadingLocation(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            // Use reverse geocoding to get city name
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            const city = data.address?.city || data.address?.town || data.address?.state || 'Current Location';
            setCurrentLocation(city);
            setLoadingLocation(false);
          } catch (error) {
            console.warn('Reverse geocoding failed, trying IP location', error);
            fetchIpLocation();
          }
        },
        (error) => {
          console.warn('Geolocation failed, trying IP location', error);
          fetchIpLocation();
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } else {
      fetchIpLocation();
    }
  };

  const handleLocationClick = () => {
    if (!user) {
      // Store redirect intent
      sessionStorage.setItem('redirectAfterLogin', '/profile?tab=addresses');
      navigate('/login');
    } else if (!user.addresses?.find(a => a.isDefault)) {
      navigate('/profile?tab=addresses');
    } else {
      navigate('/profile?tab=addresses');
    }
  };

  // Close drawer when route changes
  useEffect(() => {
    setProfileDrawerOpen(false);
  }, [location.pathname]);

  // Check if a link is active
  const isActive = (path: string) => location.pathname === path;

  // Navigation items - Removed Products and Categories
  const navItems: { name: string; path: string }[] = [];

  const userItems = user
    ? [
      { name: "Profile", path: "/profile?tab=profile", icon: <Person /> },
      {
        name: "My Orders",
        path: "/profile?tab=orders",
        icon: <ShoppingCart />,
      },
      {
        name: "Wishlist",
        path: "/profile?tab=wishlist",
        icon: <Favorite />,
      },
      { name: "Settings", path: "/profile?tab=settings", icon: <Settings /> },
    ]
    : [];

  // Handle tab navigation with URL parameters
  const handleTabClick = (path: string) => {
    navigate(path);
    setProfileDrawerOpen(false);
  };

  // Handle logout from profile drawer
  const handleLogout = () => {
    setProfileDrawerOpen(false);
    if (window.confirm("Are you sure you want to log out?")) {
      logout();
      navigate("/");
    }
  };

  const handleSearch = (query: string) => {
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  const renderProfileDrawer = () => (
    <Drawer
      anchor="right"
      open={profileDrawerOpen}
      onClose={() => setProfileDrawerOpen(false)}
      PaperProps={{
        sx: {
          width: { xs: "85%", sm: "340px" },
          maxWidth: "400px",
          background: "#ffffff",
          borderLeft: "1px solid #e2e8f0",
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
            onClick={() => setProfileDrawerOpen(false)}
            sx={{
              position: "absolute",
              top: 16,
              right: 16,
              color: "#64748b",
              backgroundColor: "#f1f5f9",
              "&:hover": {
                backgroundColor: "#e2e8f0",
                color: "#ef4444",
                transform: "rotate(90deg)",
              },
              transition: "all 0.3s ease",
              zIndex: 10,
            }}
          >
            <CloseIcon />
          </IconButton>

          <Fade in={profileDrawerOpen} timeout={600}>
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
                    border: "3px solid #4F46E5",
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
                    in={profileDrawerOpen}
                    timeout={400 + index * 100}
                  >
                    <ListItemButton
                      onClick={() => handleTabClick(item.path)}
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
            <Slide direction="up" in={profileDrawerOpen} timeout={600}>
              <ListItemButton
                onClick={handleLogout}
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

  if (isAuthPage) {
    return null;
  }

  return (
    <>
      <PromotionalBanner />
      <nav className="fixed top-8 left-0 right-0 z-[100] px-2 pt-2">
        <div className="max-w-8xl mx-auto">
          {" "}
          {/* Fixed: max-w-10xl → max-w-7xl (standard) */}
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 rounded-2xl shadow-lg shadow-gray-900/5 transition-all duration-300 hover:shadow-xl">
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16 items-center">
                {/* Logo */}
                <div className="flex-shrink-0 flex items-center gap-4">
                  <Link
                    to="/"
                    className="text-2xl font-bold text-slate-900 hover:text-indigo-600 transition-colors duration-300 relative group"
                  >
                    <img src="/logo.png" alt="roguethread" className="h-12 w-auto object-contain" />
                  </Link>

                  {/* Delivering to section */}
                  <div className="hidden md:flex flex-col">
                    <span className="text-xs text-gray-500">Delivering to</span>
                    <button
                      onClick={handleLocationClick}
                      className="flex items-center gap-1 text-sm font-semibold text-gray-900 hover:text-indigo-600 transition-colors group"
                      style={{ background: 'transparent', border: 'none', padding: 0, width: 'auto' }}
                    >
                      <LocationIcon style={{ fontSize: 16 }} className="text-indigo-600" />
                      <span className="max-w-[100px] truncate text-left">
                        {user?.addresses?.find(a => a.isDefault)
                          ? `${user.addresses.find(a => a.isDefault)?.city}, ${user.addresses.find(a => a.isDefault)?.zipCode}`
                          : loadingLocation
                            ? 'Detecting...'
                            : currentLocation || 'Select location'
                        }
                      </span>
                      <ChevronRight className="text-gray-400 group-hover:text-indigo-600 transition-colors" style={{ fontSize: 16 }} />
                    </button>
                  </div>
                </div>

                {/* Desktop: Search + Nav */}
                <div className="hidden md:flex items-center gap-3">
                  {/* ✅ SearchBar — Desktop */}
                  <SearchBar
                    onSearch={handleSearch}
                    placeholder="Search products, categories..."
                    className="w-80"
                  />

                  {navItems.map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 
                        hover:scale-105 active:scale-95 relative overflow-hidden group ${isActive(item.path)
                          ? "text-indigo-600 bg-indigo-50 shadow-sm"
                          : "text-slate-600 hover:text-indigo-600 hover:bg-indigo-50"
                        }`}
                    >
                      {item.name}
                      {!isActive(item.path) && (
                        <span
                          className="absolute inset-0 w-full h-full bg-indigo-50 
                          opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                        ></span>
                      )}
                    </Link>
                  ))}

                  {user ? (
                    <div className="flex items-center gap-3 ml-4 pl-4 border-l border-gray-200 dark:border-gray-700">
                      {/* Cart Icon */}
                      <Link
                        to="/cart"
                        className="relative p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                          transition-all duration-300 hover:scale-110 active:scale-95 group"
                      >
                        <ShoppingCart />
                        {cartCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md animate-pulse">
                            {cartCount > 99 ? '99+' : cartCount}
                          </span>
                        )}
                        <span
                          className="absolute inset-0 w-full h-full rounded-xl bg-purple-500/10 
                          opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        ></span>
                      </Link>

                      {/* Wishlist Icon */}
                      <Link
                        to="/wishlist"
                        className="relative p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                          transition-all duration-300 hover:scale-110 active:scale-95 group"
                      >
                        {wishlistCount > 0 ? <Favorite className="text-pink-500" /> : <FavoriteBorder />}
                        {wishlistCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md">
                            {wishlistCount > 99 ? '99+' : wishlistCount}
                          </span>
                        )}
                        <span
                          className="absolute inset-0 w-full h-full rounded-xl bg-purple-500/10 
                          opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        ></span>
                      </Link>

                      <span
                        className="text-sm font-medium text-indigo-700 hidden lg:inline px-2
                        animate-pulse"
                      >
                        Hi, {user?.name?.split(" ")[0]}
                      </span>

                      <button
                        onClick={() => setProfileDrawerOpen(true)}
                        className="p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                          transition-all duration-300 hover:scale-110 active:scale-95 relative group"
                      >
                        <MenuIcon />
                        <span
                          className="absolute inset-0 w-full h-full rounded-xl bg-purple-500/10 
                          opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        ></span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 ml-4">
                      <Button href="/login" variant="primary" size="md">
                        Login
                      </Button>
                    </div>
                  )}
                </div>

                {/* Mobile: Search + Menu/Login */}
                <div className="md:hidden flex items-center gap-2">
                  {/* ✅ Compact SearchBar — Mobile */}
                  <SearchBar
                    onSearch={handleSearch}
                    placeholder="Search..."
                    className="w-32"
                  />
                  {user ? (
                    <button
                      onClick={() => setProfileDrawerOpen(true)}
                      className="p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                        transition-all duration-300 hover:scale-110 active:scale-95 relative group"
                    >
                      <MenuIcon />
                      <span
                        className="absolute inset-0 w-full h-full bg-purple-500/10 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                      ></span>
                    </button>
                  ) : (
                    <Link
                      to="/login"
                      className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 
                        hover:text-indigo-600 hover:bg-indigo-50 
                        transition-all duration-300 hover:scale-105 active:scale-95 relative group"
                    >
                      Login
                      <span
                        className="absolute inset-0 w-full h-full bg-purple-500/10 
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
                      ></span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Profile Drawer */}
      {renderProfileDrawer()}
    </>
  );
};

export default Navigation;
