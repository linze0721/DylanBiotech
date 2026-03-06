import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';

export function useNavigation() {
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
        if (!user?.addresses?.find((a: { isDefault?: boolean }) => a.isDefault)) {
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
            sessionStorage.setItem('redirectAfterLogin', '/profile?tab=addresses');
            navigate('/login');
        } else {
            navigate('/profile?tab=addresses');
        }
    };

    // Close drawer when route changes
    useEffect(() => {
        setProfileDrawerOpen(false);
    }, [location.pathname]);

    const isActive = (path: string) => location.pathname === path;

    const navItems: { name: string; path: string }[] = [];

    const handleTabClick = (path: string) => {
        navigate(path);
        setProfileDrawerOpen(false);
    };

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

    return {
        user,
        cartCount,
        wishlistCount,
        location,
        profileDrawerOpen,
        setProfileDrawerOpen,
        currentLocation,
        loadingLocation,
        isAuthPage,
        isActive,
        navItems,
        handleLocationClick,
        handleTabClick,
        handleLogout,
        handleSearch,
    };
}
