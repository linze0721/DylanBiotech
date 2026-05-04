// src/pages/ProfilePage.tsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from '@/modules/auth/store/useAuthStore';
import axiosClient from '@/api/axiosClient';
import { OrdersTab } from '@/modules/auth/components/profile/OrdersTab';
import { WishlistTab } from '@/modules/auth/components/profile/WishlistTab';
import { SettingsTab } from '@/modules/auth/components/profile/SettingsTab';
import { AddressTab } from '@/modules/auth/components/profile/AddressTab';
import { ProfileOverview } from '@/modules/auth/components/profile/ProfileOverview';
import { useLocation, useNavigate } from "react-router-dom";
import { Layout } from '@/modules/core/components/layout/Layout';
import { Breadcrumbs } from '@/modules/core/components/Breadcrumbs';
import { 
    FiUser, FiPackage, FiHeart, FiMapPin, FiSettings, FiLogOut 
} from "react-icons/fi";

// ✅ Updated tab structure
type TabValue = "profile" | "orders" | "wishlist" | "settings" | "addresses";

const TABS: { value: TabValue; label: string; icon: React.ElementType }[] = [
  { value: "profile", label: "Profile", icon: FiUser },
  { value: "orders", label: "Order History", icon: FiPackage },
  { value: "wishlist", label: "Wishlist", icon: FiHeart },
  { value: "addresses", label: "Addresses", icon: FiMapPin },
  { value: "settings", label: "Settings", icon: FiSettings },
];

export default function ProfilePage() {
  const { user, loading: authLoading, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const getInitialTab = (): TabValue => {
    const urlParams = new URLSearchParams(location.search);
    const tabParam = urlParams.get("tab");
    if (
      tabParam &&
      ["profile", "orders", "wishlist", "settings", "addresses"].includes(tabParam)
    ) {
      return tabParam as TabValue;
    }
    return "profile"; // default to "Profile"
  };

  const [activeTab, setActiveTab] = useState<TabValue>(getInitialTab());
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch profile data
  useEffect(() => {
    if (!user || authLoading) return;
    (async () => {
      setLoading(true);
      try {
        const response = await axiosClient.get('/users/profile');
        setProfileData(response.data || {});
      } catch (e: any) {
        setError(e.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    })();
  }, [user, authLoading]);

  // Sync URL tab param with activeTab
  useEffect(() => {
    const newTab = getInitialTab();
    if (newTab !== activeTab) {
      setActiveTab(newTab);
    }
  }, [location.search, activeTab]);

  // Handle tab change → update URL
  const handleTabChange = (tab: TabValue) => {
    setActiveTab(tab);
    navigate(`/profile?tab=${tab}`);
  };

  // Handle logout
  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      logout();
      navigate("/");
    }
  };

  if (authLoading || loading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 pt-[110px] pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 flex flex-col md:flex-row gap-8">
          <div className="animate-pulse bg-white rounded-2xl w-full md:w-64 h-80 border border-gray-100 flex-shrink-0"></div>
          <div className="animate-pulse bg-white rounded-2xl w-full h-[600px] border border-gray-100 flex-grow"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 pt-[110px] pb-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
            <div className="inline-block p-6 bg-rose-50 rounded-2xl border border-rose-100">
                <p className="text-xl font-bold text-rose-600">{error}</p>
            </div>
        </div>
      </div>
    );
  }

  const safeProfile = {
    name: profileData?.name || user.name || "User",
    email: profileData?.email || user.email || "",
    phone: profileData?.phone || "",
    avatar: profileData?.avatar || "",
    role: profileData?.role || user.role || "member",
    createdAt: profileData?.createdAt || "",
  };

  const renderContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <ProfileOverview
            profileData={safeProfile}
            onEditClick={() => handleTabChange("settings")}
          />
        );
      case "orders":
        return <OrdersTab />;
      case "wishlist":
        return <WishlistTab />;
      case "addresses":
        return <AddressTab />;
      case "settings":
        return <SettingsTab />;
      default:
        return (
          <ProfileOverview
            profileData={safeProfile}
            onEditClick={() => handleTabChange("settings")}
          />
        );
    }
  };

  return (
    <Layout showSurface={false}>
      <div className="min-h-screen bg-gray-50 pt-[110px] pb-12 flex flex-col">
        <div className="max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8">
          
          <div className="mb-6 lg:pl-4">
            <Breadcrumbs
              items={[
                { label: 'Account', href: '/profile' },
                { label: TABS.find(t => t.value === activeTab)?.label || 'Profile' }
              ]}
              className="pl-2"
            />
          </div>

          <div className="flex flex-col md:flex-row gap-8 lg:gap-10">
            {/* Left Column: Tabs Sidebar */}
            <div className="w-full md:w-64 lg:w-72 flex-shrink-0">
                
                <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">
                    Navigation
                </h2>
                
                <nav className="flex flex-col gap-1.5 bg-white p-2.5 rounded-2xl border border-gray-100 shadow-sm">
                    {TABS.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.value;
                        return (
                            <button
                                key={tab.value}
                                onClick={() => handleTabChange(tab.value)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-left font-medium ${
                                    isActive 
                                        ? 'bg-indigo-50 text-indigo-700 font-bold px-5' 
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                }`}
                            >
                                <Icon className={`text-xl ${isActive ? 'text-indigo-600' : 'text-gray-400'}`} />
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>

                <div className="mt-4 bg-white p-2.5 rounded-2xl border border-gray-100 shadow-sm">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl transition-all duration-200 text-left font-medium text-rose-600 hover:bg-rose-50"
                    >
                        <FiLogOut className="text-xl" />
                        Log Out
                    </button>
                </div>

            </div>

            {/* Right Column: Tab Content Container */}
            <div className="flex-1 min-w-0">
                <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                >
                    {renderContent()}
                </motion.div>
                </AnimatePresence>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}
