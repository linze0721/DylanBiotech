import { create } from 'zustand';
import axios from 'axios';
import axiosClient from '@/api/axiosClient';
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
    loginWithGoogle: (idToken: string, email?: string | null, name?: string | null, avatar?: string | null) => Promise<void>;
    loginWithOtp: (email: string, otp: string) => Promise<void>;
    logout: () => void;
    refreshAccessToken: () => Promise<void>;
    initialize: () => void;
}

type AuthStore = AuthState & AuthActions;

/** Extract user fields from the auth response data */
function extractUser(data: any): User {
    return {
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
        addresses: data.addresses || [],
    };
}

/** Persist token + user to localStorage or sessionStorage */
function persistAuth(token: string, user: User, rememberMe: boolean) {
    const primary = rememberMe ? localStorage : sessionStorage;
    const secondary = rememberMe ? sessionStorage : localStorage;

    primary.setItem('token', token);
    primary.setItem('user', JSON.stringify(user));

    if (rememberMe) {
        localStorage.setItem('tokenExpiry', new Date(Date.now() + 15 * 60 * 1000).toISOString());
    }

    // Clean up the other storage
    secondary.removeItem('token');
    secondary.removeItem('user');
    if (!rememberMe) {
        localStorage.removeItem('tokenExpiry');
    }
}

export const useAuthStore = create<AuthStore>((set, get) => ({
    user: null,
    token: null,
    loading: true,

    setUser: (user) => set({ user }),
    setToken: (token) => set({ token }),

    initialize: () => {
        const storedToken = localStorage.getItem('token') || sessionStorage.getItem('token');
        const storedUser = localStorage.getItem('user') || sessionStorage.getItem('user');
        const tokenExpiry = localStorage.getItem('tokenExpiry');

        if (storedToken && storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);

                if (tokenExpiry && new Date() > new Date(tokenExpiry)) {
                    console.log('🕒 Token expired — attempting refresh...');
                    get().refreshAccessToken();
                    return;
                }

                set({ user: parsedUser, token: storedToken });
                console.log('✅ User restored from storage');
            } catch (e) {
                console.error('Failed to parse stored user data');
                get().logout();
            }
        }
        set({ loading: false });
    },

    refreshAccessToken: async () => {
        try {
            // Use raw axios (not axiosClient) to avoid infinite interceptor loops
            const response = await axios.post('/api/v1/auth/refresh-token', null, {
                withCredentials: true,
            });

            const refreshPayload = response.data?.data ?? response.data;
            const token = refreshPayload?.token;

            if (!token) throw new Error('Refresh failed');

            const newExpiry = new Date(Date.now() + 15 * 60 * 1000).toISOString();

            set({ token });
            localStorage.setItem('token', token);
            localStorage.setItem('tokenExpiry', newExpiry);

            if (sessionStorage.getItem('token')) {
                sessionStorage.setItem('token', token);
            }

            console.log('✅ Access token refreshed');
        } catch (error) {
            console.error('❌ Failed to refresh token:', error);
            get().logout();
        } finally {
            set({ loading: false });
        }
    },

    login: async (email, password, rememberMe = false) => {
        try {
            const response = await axiosClient.post('/auth/login', { email, password });
            const data = response.data;
            const userData = extractUser(data);

            set({ user: userData, token: data.token });
            persistAuth(data.token, userData, rememberMe);
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'Login failed');
        }
    },

    register: async (name, email, password) => {
        try {
            const response = await axiosClient.post('/auth/register', { name, email, password });
            const data = response.data;
            const userData = extractUser(data);

            set({ user: userData, token: data.token });
            persistAuth(data.token, userData, false);
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'Registration failed');
        }
    },

    loginWithGoogle: async (idToken, email, name, avatar) => {
        try {
            const response = await axiosClient.post('/auth/google', { idToken, email, name, avatar });
            const data = response.data;
            const userData = extractUser(data);

            set({ user: userData, token: data.token });
            persistAuth(data.token, userData, true);
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'Google login failed');
        }
    },

    loginWithOtp: async (email, otp) => {
        try {
            const response = await axiosClient.post('/auth/verify-otp', { email, otp });
            const data = response.data;
            const userData = extractUser(data);

            set({ user: userData, token: data.token });
            persistAuth(data.token, userData, true);
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'OTP verification failed');
        }
    },

    logout: () => {
        axiosClient.post('/auth/logout').catch(() => {});
        set({ user: null, token: null });
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('tokenExpiry');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
    },
}));
