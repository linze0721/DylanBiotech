import type React from "react";
import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { useCartStore } from '@/modules/checkout/store/useCartStore';
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';
import { SearchBar } from '@/modules/core/components/SearchBar';
import { PromotionalBanner } from './PromotionalBanner';
import { ProfileDrawer } from './ProfileDrawer';
import { Button } from '@dylan/ui';
import { toast } from 'react-hot-toast';
import {
  Menu as MenuIcon,
  ShoppingCart,
  FavoriteBorder,
  Favorite,
  LocationOn as LocationIcon,
  ChevronRight,
} from "@mui/icons-material";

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

  // Navigation items
  const navItems: { name: string; path: string }[] = [];

  const handleTabClick = (path: string) => {
    navigate(path);
    setProfileDrawerOpen(false);
  };

  const handleLogout = () => {
    setProfileDrawerOpen(false);
    toast((t) => (
      <div className="flex flex-col gap-3">
        <p className="font-medium text-gray-900">Are you sure you want to log out?</p>
        <div className="flex gap-2 justify-end mt-2">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              logout();
              navigate("/");
              toast.dismiss(t.id);
              toast.success("Logged out successfully");
            }}
            className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700 transition-colors shadow-sm"
          >
            Log Out
          </button>
        </div>
      </div>
    ), { duration: Infinity, id: 'logout-confirm' });
  };

  const handleSearch = (query: string) => {
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  if (isAuthPage) {
    return null;
  }

  return (
    <>
      <PromotionalBanner />
      <nav className="fixed top-8 left-0 right-0 z-[100] px-2 pt-2">
        <div className="max-w-8xl mx-auto">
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
                        aria-label="Shopping Cart"
                        className="relative p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 
                          transition-all duration-300 hover:scale-110 active:scale-95 group"
                      >
                        <ShoppingCart />
                        {cartCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-md">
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
                        aria-label="Wishlist"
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
                        className="text-sm font-medium text-indigo-700 hidden lg:inline px-2"
                      >
                        Hi, {user?.name?.split(" ")[0]}
                      </span>

                      <button
                        aria-label="Open Profile Menu"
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
                  <SearchBar
                    onSearch={handleSearch}
                    placeholder="Search..."
                    className="w-32"
                  />
                  
                  {user && (
                    <div className="flex items-center">
                      <Link
                        to="/wishlist"
                        aria-label="Wishlist"
                        className="relative p-2 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        {wishlistCount > 0 ? <Favorite className="text-pink-500" fontSize="small" /> : <FavoriteBorder fontSize="small" />}
                        {wishlistCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center shadow-md">
                            {wishlistCount > 99 ? '99+' : wishlistCount}
                          </span>
                        )}
                      </Link>

                      <Link
                        to="/cart"
                        aria-label="Shopping Cart"
                        className="relative p-2 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <ShoppingCart fontSize="small" />
                        {cartCount > 0 && (
                          <span className="absolute -top-1 -right-1 bg-rose-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center shadow-md">
                            {cartCount > 99 ? '99+' : cartCount}
                          </span>
                        )}
                      </Link>
                    </div>
                  )}

                  {user ? (
                    <button
                      aria-label="Open Profile Menu"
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

      {/* Profile Drawer - Now using shared Tailwind component */}
      <ProfileDrawer
        user={user}
        open={profileDrawerOpen}
        onClose={() => setProfileDrawerOpen(false)}
        onTabClick={handleTabClick}
        onLogout={handleLogout}
      />
    </>
  );
};

export default Navigation;
