// src/pages/ProfilePage.tsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from '@/modules/auth/store/useAuthStore';
import { apiFetch } from "@/utils/apiFetch";
// import { ProfileTab } from '@/modules/auth/components/profile/ProfileTab"; // Will be used for "My Services'
import { OrdersTab } from '@/modules/auth/components/profile/OrdersTab';
import { WishlistTab } from '@/modules/auth/components/profile/WishlistTab';
import { SettingsTab } from '@/modules/auth/components/profile/SettingsTab';
import { AddressTab } from '@/modules/auth/components/profile/AddressTab';
import { ProfileOverview } from '@/modules/auth/components/profile/ProfileOverview';
import { useLocation, useNavigate } from "react-router-dom";
import {
  Box,
  Skeleton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  Button,
} from "@mui/material";
import Navbar from '@/modules/core/components/layout/Navigation';
import LogoutIcon from "@mui/icons-material/Logout";
import { Layout } from '@/modules/core/components/layout/Layout';

// ✅ Updated tab structure
type TabValue = "profile" | "orders" | "wishlist" | "settings" | "addresses";

const TABS: { value: TabValue; label: string }[] = [
  { value: "profile", label: "Profile" },
  { value: "orders", label: "Order History" },
  { value: "wishlist", label: "Wishlist" },
  { value: "addresses", label: "Addresses" },
  { value: "settings", label: "Settings" },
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
        const res = await apiFetch("/users/profile").then((r: any) => r.json());
        // Handle ApiResponse structure: { success: true, data: { ...user }, message: ... }
        setProfileData(res.data || res);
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
      <>
        <Navbar />
        <Box sx={{ p: { xs: 2, md: 4 }, display: "flex", gap: 4, pt: "110px" }}>
          <Skeleton variant="rectangular" width={200} height={300} />
          <Skeleton variant="rectangular" width="100%" height={400} />
        </Box>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <Box sx={{ p: { xs: 2, md: 4 }, color: "error.main", pt: "110px" }}>
          {error}
        </Box>
      </>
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
        return <SettingsTab profileData={safeProfile} />;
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
    <>
      <Navbar />
      <Layout surfaceHeight={80}>
        <Box
          sx={{
            p: { xs: 2, md: 4 },
            pt: "110px",
            display: "flex",
            gap: { xs: 2, md: 4 },
            flexDirection: { xs: "column", md: "row" },
            maxWidth: "1400px",
            mx: "auto",
          }}
        >
          {/* Left Column: Tabs + Logout */}
          <Box sx={{ width: { xs: "100%", md: 260 }, flexShrink: 0 }}>
            <Typography
              variant="h6"
              sx={{ mb: 2, fontWeight: "bold", color: "text.primary", px: 1 }}
            >
              Account
            </Typography>
            <List
              component="nav"
              sx={{
                borderRadius: 2,
                overflow: "hidden",
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              {TABS.map((tab) => (
                <ListItem key={tab.value} disablePadding>
                  <ListItemButton
                    selected={activeTab === tab.value}
                    onClick={() => handleTabChange(tab.value)}
                    sx={{
                      py: 1.5,
                      px: 2,
                      borderLeft: "4px solid transparent",
                      "&.Mui-selected": {
                        backgroundColor: "primary.50",
                        color: "primary.main",
                        borderLeftColor: "primary.main",
                        "&:hover": { backgroundColor: "primary.100" },
                      },
                      "&:hover": {
                        backgroundColor: "action.hover",
                      },
                    }}
                  >
                    <ListItemText
                      primary={tab.label}
                      primaryTypographyProps={{
                        fontWeight: activeTab === tab.value ? 600 : 400,
                      }}
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>

            {/* Logout Button */}
            <Box sx={{ mt: 3 }}>
              <Button
                fullWidth
                variant="outlined"
                color="error"
                startIcon={<LogoutIcon />}
                onClick={handleLogout}
                sx={{
                  py: 1.2,
                  fontWeight: "medium",
                  borderRadius: 2,
                  textTransform: "none",
                  borderColor: "error.light",
                  color: "error.main",
                  "&:hover": {
                    borderColor: "error.main",
                    backgroundColor: "error.50",
                  },
                }}
              >
                Logout
              </Button>
            </Box>
          </Box>

          {/* Right Column: Content */}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </Box>
        </Box>
      </Layout>
    </>
  );
}
