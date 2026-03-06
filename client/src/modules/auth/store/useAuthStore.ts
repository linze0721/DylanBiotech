import { create } from 'zustand';
import type { User } from '@/types/user';
export type { User } from '@/types/user';

// Compatibility alias
export const useAuth = () => useAuthStore();

interface AuthState {
    user: User | null;
    token: string | null;
    loading: boolean;
}

interface AuthActions {
    setUser: (user: User | null) => void;
    setToken: (token: string | null) => void;
    login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    loginWithGoogle: (idToken: string) => Promise<void>;
    loginWithOtp: (email: string, otp: string) => Promise<void>;
    logout: () => void;
    refreshAccessToken: () => Promise<void>;
    initialize: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>((set, get) => ({
    user: null,
    token: null,
    loading: true,

    setUser: (user) => set({ user }),
    setToken: (token) => set({ token }),

    initialize: () => {
        const storedToken = localStorage.getItem("token") || sessionStorage.getItem("token");
        const storedUser = localStorage.getItem("user") || sessionStorage.getItem("user");
        const tokenExpiry = localStorage.getItem("tokenExpiry");

        if (storedToken && storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);

                if (tokenExpiry && new Date() > new Date(tokenExpiry)) {
                    console.log("🕒 Token expired — attempting refresh...");
                    get().refreshAccessToken();
                    return;
                }

                set({ user: parsedUser, token: storedToken });
                console.log("✅ User restored from storage:", parsedUser.email);
            } catch (e) {
                console.error("Failed to parse stored user data");
                get().logout();
            }
        }
        set({ loading: false });
    },

    refreshAccessToken: async () => {
        try {
            const response = await fetch("/api/v1/auth/refresh-token", {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) throw new Error("Refresh failed");

            const data = await response.json();
            const newExpiry = new Date(Date.now() + 15 * 60 * 1000).toISOString();
            const { token } = data;

            set({ token });
            localStorage.setItem("token", token);
            localStorage.setItem("tokenExpiry", newExpiry);

            // Also update session storage if it was used
            if (sessionStorage.getItem("token")) {
                sessionStorage.setItem("token", token);
            }

            console.log("✅ Access token refreshed");
        } catch (error) {
            console.error("❌ Failed to refresh token:", error);
            get().logout();
        } finally {
            set({ loading: false });
        }
    },

    login: async (email, password, rememberMe = false) => {
        const response = await fetch("/api/v1/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
            credentials: "include",
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Login failed");
        }

        const responseData = await response.json();
        const data = responseData.data;
        const userData = {
            _id: data._id,
            name: data.name,
            email: data.email,
            role: data.role,
            addresses: data.addresses,
        };

        set({ user: userData, token: data.token });

        if (rememberMe) {
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(userData));
            localStorage.setItem("tokenExpiry", new Date(Date.now() + 15 * 60 * 1000).toISOString());
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");
        } else {
            sessionStorage.setItem("token", data.token);
            sessionStorage.setItem("user", JSON.stringify(userData));
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("tokenExpiry");
        }
    },

    register: async (name, email, password) => {
        const response = await fetch("/api/v1/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password }),
            credentials: "include",
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Registration failed");
        }

        const responseData = await response.json();
        const data = responseData.data;
        const userData = {
            _id: data._id,
            name: data.name,
            email: data.email,
            role: data.role,
            addresses: [],
        };

        set({ user: userData, token: data.token });

        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(userData));
    },

    loginWithGoogle: async (idToken) => {
        const response = await fetch("/api/v1/auth/google", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ idToken }),
            credentials: "include",
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Google login failed");
        }

        const responseData = await response.json();
        const data = responseData.data;
        const userData = {
            _id: data.user._id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            addresses: data.user.addresses,
        };

        set({ user: userData, token: data.user.token });

        localStorage.setItem("token", data.user.token);
        localStorage.setItem("user", JSON.stringify(userData));
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
    },

    loginWithOtp: async (email, otp) => {
        const response = await fetch("/api/v1/auth/verify-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, otp }),
            credentials: "include",
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "OTP verification failed");
        }

        const responseData = await response.json();
        const data = responseData.data;
        const userData = {
            _id: data.user._id,
            name: data.user.name,
            email: data.user.email,
            role: data.user.role,
            addresses: data.user.addresses,
        };

        set({ user: userData, token: data.user.token });

        localStorage.setItem("token", data.user.token);
        localStorage.setItem("user", JSON.stringify(userData));
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
    },

    logout: () => {
        fetch("/api/v1/auth/logout", {
            method: "POST",
            credentials: "include",
        }).finally(() => {
            set({ user: null, token: null });
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("tokenExpiry");
            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");
        });
    },
}));
